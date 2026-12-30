import {
  ProviderOutputError,
  ProviderUnavailableError,
} from '../../domain/errors';
import {
  SUGGESTION_CATEGORIES,
  type SuggestionTask,
  type TicketContext,
} from '../../domain/suggestion';
import { AnthropicProvider } from './anthropic.provider';
import { checkAiProviderContract } from './provider-contract';

const TEST_KEY = 'test-key-0000-not-a-real-credential';
const LIMITS = { timeoutMs: 20_000, maxOutputTokens: 700 } as const;

const CONTEXT: TicketContext = {
  ticketId: '55555555-5555-4555-8555-555555555555',
  title: 'Cannot sign in',
  description: 'Every attempt fails since the password reset.',
  status: 'open',
  currentPriority: 'medium',
  currentCategory: null,
  messages: [],
  truncated: false,
};

const ANSWERS: Record<SuggestionTask, unknown> = {
  summary: { text: 'Sign-in fails after a reset.', bullets: ['Access'] },
  classification: {
    category: 'access',
    confidence: 0.8,
    rationale: 'password, sign in',
  },
  priority: {
    priority: 'high',
    confidence: 0.6,
    rationale: 'the requester cannot work',
  },
  reply: { body: 'Thanks for reporting this.', followUpQuestion: null },
};

interface SentRequest {
  url: string;
  headers: Headers;
  redirect?: string;
  body: {
    model: string;
    max_tokens: number;
    system: string;
    messages: Array<{ role: string; content: string }>;
    output_config: {
      effort: string;
      format: {
        type: string;
        schema: { properties: Record<string, { enum?: string[] }> };
      };
    };
  };
}

function taskOf({ body }: SentRequest): SuggestionTask {
  const { properties } = body.output_config.format.schema;
  if (properties.category) return 'classification';
  if (properties.priority) return 'priority';
  if (properties.body) return 'reply';
  return 'summary';
}

/** The shape the Messages API documents, thinking block first. */
function message(text: string, overrides: Record<string, unknown> = {}) {
  return {
    id: 'msg_1',
    type: 'message',
    role: 'assistant',
    model: 'claude-haiku-5-5',
    content: [
      { type: 'thinking', thinking: '', signature: 'sig' },
      { type: 'text', text },
    ],
    stop_reason: 'end_turn',
    usage: { input_tokens: 412, output_tokens: 88 },
    ...overrides,
  };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function harness(respond: (sent: SentRequest) => Response) {
  const sent: SentRequest[] = [];
  const fetchImpl = (async (input: string | URL, init?: RequestInit) => {
    const request: SentRequest = {
      url: String(input),
      headers: new Headers(init?.headers),
      redirect: init?.redirect,
      body: JSON.parse(String(init?.body)),
    };
    sent.push(request);
    return respond(request);
  }) as unknown as typeof fetch;
  const provider = new AnthropicProvider({
    apiKey: TEST_KEY,
    model: 'claude-haiku-5-5',
    fetchImpl,
  });
  return {
    sent,
    run: (task: SuggestionTask = 'summary') =>
      provider.run({ task, context: CONTEXT, language: 'es', limits: LIMITS }),
    provider,
  };
}

const answering = () =>
  harness((sent) => json(message(JSON.stringify(ANSWERS[taskOf(sent)]))));

const failureOf = (attempt: Promise<unknown>): Promise<Error> =>
  attempt.then(
    () => {
      throw new Error('expected a failure');
    },
    (error: Error) => error,
  );

describe('AnthropicProvider', () => {
  it('satisfies the AiProvider contract', async () => {
    expect(await checkAiProviderContract(answering().provider)).toEqual([]);
  });

  it('asks for the task, in the right language, held to its schema', async () => {
    const { sent, run } = answering();

    await run('classification');

    const { body } = sent[0];
    expect(body.model).toBe('claude-haiku-5-5');
    expect(body.system).toContain('Never invent facts');
    expect(body.messages).toHaveLength(1);
    expect(body.messages[0].content).toContain('Cannot sign in');
    expect(body.messages[0].content).toContain('Argentine Spanish');
    expect(body.output_config.format.type).toBe('json_schema');
    expect(body.output_config.format.schema.properties.category.enum).toEqual([
      ...SUGGESTION_CATEGORIES,
    ]);
    expect(body.max_tokens).toBeGreaterThan(LIMITS.maxOutputTokens);
  });

  it('sends no numeric or length limits, which the API rejects', async () => {
    const { sent, run } = answering();
    for (const task of Object.keys(ANSWERS) as SuggestionTask[]) {
      await run(task);
    }

    const rejected =
      /^(minimum|maximum|minLength|maxLength|maxItems|multipleOf)$/;
    const keysOf = (node: unknown): string[] =>
      node && typeof node === 'object'
        ? Object.entries(node).flatMap(([key, value]) => [
            key,
            ...keysOf(value),
          ])
        : [];
    for (const { body } of sent) {
      const keys = keysOf(body.output_config.format.schema);
      expect(keys.filter((key) => rejected.test(key))).toEqual([]);
    }
  });

  it('talks only to Anthropic, with the key in a header', async () => {
    process.env.ANTHROPIC_BASE_URL = 'https://elsewhere.test';
    try {
      const { sent, run } = answering();
      await run();

      expect(new URL(sent[0].url).origin).toBe('https://api.anthropic.com');
      expect(sent[0].url).not.toContain(TEST_KEY);
      expect([...sent[0].headers.values()].join()).toContain(TEST_KEY);
      expect(sent[0].redirect).toBe('error');
    } finally {
      delete process.env.ANTHROPIC_BASE_URL;
    }
  });

  it('returns the answer, the model that gave it and what it used', async () => {
    expect(await answering().run()).toEqual({
      data: ANSWERS.summary,
      model: 'claude-haiku-5-5',
      usage: { inputTokens: 412, outputTokens: 88 },
    });
  });

  it.each(['refusal', 'max_tokens', 'schema_enforcement_failed'])(
    'does not use an answer that stopped with %s',
    async (stop_reason) => {
      const { run } = harness(() =>
        json(message(JSON.stringify(ANSWERS.summary), { stop_reason })),
      );

      const failure = await failureOf(run());
      expect(failure).toBeInstanceOf(ProviderUnavailableError);
      expect(failure.message).toContain(stop_reason);
    },
  );

  it('treats an empty response as an outage, and prose as a bad answer', async () => {
    const empty = harness(() => json(message('', { content: [] })));
    const prose = harness(() => json(message('Sure! Here it is:')));

    expect(await failureOf(empty.run())).toBeInstanceOf(
      ProviderUnavailableError,
    );
    expect(await failureOf(prose.run())).toBeInstanceOf(ProviderOutputError);
  });

  it('explains a rejected call, after a single attempt', async () => {
    const { sent, run } = harness(() =>
      json(
        {
          type: 'error',
          error: { type: 'rate_limit_error', message: 'Too many tokens' },
        },
        429,
      ),
    );

    const failure = await failureOf(run());
    expect(failure).toBeInstanceOf(ProviderUnavailableError);
    expect(failure.message).toContain(
      'HTTP 429 (rate limited): Too many tokens',
    );
    expect(sent).toHaveLength(1);
  });

  it('keeps the key out of every failure', async () => {
    const quoted = harness(() =>
      json(
        {
          type: 'error',
          error: {
            type: 'authentication_error',
            message: `invalid key ${TEST_KEY}`,
          },
        },
        401,
      ),
    );
    const echoed = harness(() => {
      throw new Error('fetch failed', {
        cause: new Error(`sent x-api-key: ${TEST_KEY}`),
      });
    });

    for (const { run } of [quoted, echoed]) {
      const failure = await failureOf(run());
      expect(failure).toBeInstanceOf(ProviderUnavailableError);
      expect(failure.message).not.toContain(TEST_KEY);
      expect(failure.message).toContain('[redacted]');
    }
  });
});
