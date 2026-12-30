import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type {
  AiProvider,
  AiProviderOutput,
  AiTaskRequest,
} from '../../application/ports/ai-provider';
import {
  ProviderOutputError,
  ProviderUnavailableError,
} from '../../domain/errors';
import { describeExternalError, redactSecrets } from '../../domain/redaction';
import { SUGGESTION_OUTPUT_SCHEMAS } from '../../domain/suggestion-outputs';
import { buildPrompt, SYSTEM_INSTRUCTION } from './ticket-prompt';

const BASE_URL = 'https://api.anthropic.com';

/**
 * Current Claude models think before they answer, and that counts towards the
 * same ceiling as the answer. Without room for it, a long draft would be cut.
 */
const THINKING_ROOM_TOKENS = 1_000;

export interface AnthropicProviderOptions {
  apiKey: string;
  model: string;
  /** Overridable for tests. */
  fetchImpl?: typeof fetch;
}

/**
 * Anthropic's Claude behind the AiProvider port, through the official SDK.
 *
 * The answer's JSON Schema is derived from the domain schema, so there is no
 * second copy to keep in step. It is still not trusted: the application layer
 * validates whatever comes back (ADR 0010).
 */
export class AnthropicProvider implements AiProvider {
  readonly id = 'anthropic';
  readonly model: string;

  private readonly apiKey: string;
  private readonly client: Anthropic;

  constructor({ apiKey, model, fetchImpl }: AnthropicProviderOptions) {
    this.model = model;
    this.apiKey = apiKey;
    this.client = new Anthropic({
      apiKey,
      // The SDK also reads these from the environment. Stated here so that a
      // stray variable cannot send ticket text to another address.
      authToken: null,
      baseURL: BASE_URL,
      // One attempt per call: a retry would double the spend and the wait.
      maxRetries: 0,
      // Its debug log would print ticket text.
      logLevel: 'off',
      fetchOptions: { redirect: 'error' },
      ...(fetchImpl ? { fetch: fetchImpl } : {}),
    });
  }

  async run(request: AiTaskRequest): Promise<AiProviderOutput> {
    const { task, context, language, limits } = request;

    let message: Anthropic.Message;
    try {
      message = await this.client.messages.create(
        {
          model: this.model,
          max_tokens: limits.maxOutputTokens + THINKING_ROOM_TOKENS,
          system: SYSTEM_INSTRUCTION,
          messages: [
            { role: 'user', content: buildPrompt(task, language, context) },
          ],
          output_config: {
            // Four short answers about one ticket do not need long reasoning.
            effort: 'low',
            format: zodOutputFormat(SUGGESTION_OUTPUT_SCHEMAS[task]),
          },
        },
        { timeout: limits.timeoutMs },
      );
    } catch (error) {
      throw new ProviderUnavailableError(
        this.id,
        redactSecrets(describeFailure(error), [this.apiKey]),
      );
    }

    // A declined or cut answer also arrives as HTTP 200.
    if (message.stop_reason !== 'end_turn') {
      throw new ProviderUnavailableError(
        this.id,
        `the model stopped early: ${message.stop_reason}`,
      );
    }

    // By type and not by position: a thinking block can come first.
    const text = message.content.find((block) => block.type === 'text')?.text;
    if (!text) {
      throw new ProviderUnavailableError(
        this.id,
        'the response contained no model output',
      );
    }

    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      throw new ProviderOutputError(
        this.id,
        task,
        'the answer was not valid JSON despite the requested response format',
      );
    }

    return {
      data,
      model: message.model,
      usage: {
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
      },
    };
  }
}

function describeFailure(error: unknown): string {
  // Connection failures and timeouts are APIErrors too, but with no status.
  if (error instanceof Anthropic.APIError && error.status !== undefined) {
    const rateLimited =
      error instanceof Anthropic.RateLimitError ? ' (rate limited)' : '';
    return `HTTP ${error.status}${rateLimited}: ${error.apiMessage ?? 'no detail'}`;
  }
  return describeExternalError(error);
}
