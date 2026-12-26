'use client';

import { describeError } from '../lib/api-error';
import { useCallback, useEffect, useState } from 'react';
import {
  AiApiError,
  generateSuggestion,
  getAiProvider,
  listSuggestions,
  SUGGESTION_TASKS,
  type AiProviderInfo,
  type ClassificationOutput,
  type PriorityOutput,
  type ReplyOutput,
  type Suggestion,
  type SuggestionTask,
  type SummaryOutput,
} from '../lib/ai';
import { formatWait, relativeTime } from '../lib/format';
import { useDictionary } from './dictionary-context';
import { useLocale } from './locale-link';
import {
  format,
  formatParts,
  taskHint,
  taskLabel,
  type ProductDictionary,
} from '../lib/dictionaries';
import type { TicketPriority } from '../lib/tickets';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { FormError } from './ui/field';
import { HelpiFace } from './brand/helpi-face';
import styles from './ai-suggestions.module.css';

/**
 * Staff-only AI panel on a ticket.
 *
 * Three product rules are visible in this component, not just implied:
 *
 * - **A person decides.** Helpi proposes; the two buttons that act on an
 *   answer apply exactly what is on screen, and the draft only reaches the
 *   comment box, never the requester.
 * - **The source is always named.** The provider and model that answered
 *   are shown next to each suggestion, and when the provider is the local
 *   deterministic one the panel says plainly that no language model is
 *   connected. A placeholder presented as a model's opinion would be worse
 *   than no panel at all.
 * - **Nothing is generated on its own.** Each task runs when someone asks
 *   for it, because every run spends quota — or money — against whichever
 *   provider the deployment configured.
 *
 * The caller renders this only for staff; the API refuses everyone else, so
 * a mistake here is a cosmetic bug rather than a data leak.
 */

interface TaskState {
  loading: boolean;
  error: string | null;
}

const IDLE: TaskState = { loading: false, error: null };

/** The sentence for a limit on Helpi's uses, or null for any other failure. */
function describeLimit(dict: ProductDictionary, error: unknown): string | null {
  if (!(error instanceof AiApiError)) {
    return null;
  }
  const wait = formatWait(
    error.retryAfterSeconds ?? 60,
    dict.common.languageTag,
  );
  switch (error.code) {
    case 'ai.usage_limit_person':
      return format(dict.ai.limitPerson, { wait });
    case 'ai.usage_limit_organization':
      return format(dict.ai.limitOrganization, { wait });
    case 'ai.usage_limit_unavailable':
      return dict.ai.limitUnavailable;
    default:
      return null;
  }
}

export function AiSuggestions({
  ticketId,
  accessToken,
  currentPriority,
  onApplyPriority,
  onUseDraft,
}: {
  ticketId: string;
  accessToken: string;
  currentPriority: TicketPriority;
  /** Absent when the reader may not change it, or the ticket is closed. */
  onApplyPriority?: (priority: TicketPriority) => Promise<void>;
  onUseDraft?: (text: string) => void;
}) {
  const dict = useDictionary();
  const language = useLocale();
  const [provider, setProvider] = useState<AiProviderInfo | null>(null);
  const [suggestions, setSuggestions] = useState<
    Partial<Record<SuggestionTask, Suggestion>>
  >({});
  const [states, setStates] = useState<Record<SuggestionTask, TaskState>>({
    summary: IDLE,
    classification: IDLE,
    priority: IDLE,
    reply: IDLE,
  });
  const [panelError, setPanelError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [info, existing] = await Promise.all([
        getAiProvider(accessToken),
        listSuggestions(accessToken, ticketId),
      ]);
      setProvider(info);
      setSuggestions(
        Object.fromEntries(existing.map((row) => [row.task, row])) as Partial<
          Record<SuggestionTask, Suggestion>
        >,
      );
      setPanelError(null);
    } catch (error) {
      setPanelError(describeError(dict, error, dict.ai.unavailable));
    }
  }, [accessToken, ticketId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(task: SuggestionTask, together = false) {
    // An earlier limit may be over, and two sentences would contradict.
    setPanelError(null);
    setStates((current) => ({
      ...current,
      [task]: { loading: true, error: null },
    }));
    try {
      const suggestion = await generateSuggestion(
        accessToken,
        ticketId,
        task,
        language,
      );
      setSuggestions((current) => ({ ...current, [task]: suggestion }));
      setStates((current) => ({ ...current, [task]: IDLE }));
    } catch (error) {
      const limit = describeLimit(dict, error);
      if (limit && together) {
        // Said once beside the button, not again under every task.
        setPanelError(limit);
        setStates((current) => ({ ...current, [task]: IDLE }));
        return;
      }
      setStates((current) => ({
        ...current,
        [task]: {
          loading: false,
          error: limit ?? describeError(dict, error, dict.ai.failed),
        },
      }));
    }
  }

  function readAll() {
    missing.forEach((task) => void run(task, true));
  }

  const missing = SUGGESTION_TASKS.filter((task) => !suggestions[task]);
  const reading = missing.some((task) => states[task].loading);

  return (
    <section className={styles.panel} aria-labelledby="ai-panel-title">
      <header className={styles.header}>
        <h2 id="ai-panel-title" className={styles.title}>
          <HelpiFace size={36} />
          {dict.ai.heading}
        </h2>
        <p className={styles.lead}>{dict.ai.lead}</p>
        {provider ? <ProviderNotice provider={provider} /> : null}
        {provider && missing.length > 1 ? (
          <div className={styles.readAll}>
            <Button loading={reading} onClick={readAll}>
              {dict.ai.readAll}
            </Button>
            <p className={styles.taskHint}>{dict.ai.readAllNote}</p>
          </div>
        ) : null}
      </header>

      {panelError ? <FormError>{panelError}</FormError> : null}

      <ul className={styles.tasks}>
        {SUGGESTION_TASKS.map((task) => (
          <li key={task}>
            <Card className={styles.task}>
              <div className={styles.taskHeader}>
                <div>
                  <h3 className={styles.taskTitle}>{taskLabel(dict, task)}</h3>
                  <p className={styles.taskHint}>{taskHint(dict, task)}</p>
                </div>
                {/* Four buttons with the same visible word would be four
                    identical stops for a screen reader, so each one names
                    its task in its accessible label. */}
                <Button
                  variant="secondary"
                  size="sm"
                  loading={states[task].loading}
                  aria-label={format(dict.ai.actionLabel, {
                    action: suggestions[task]
                      ? dict.ai.regenerate
                      : dict.ai.generate,
                    // Lowercased so the label reads as a sentence rather than
                    // a heading: "Generate summary", "Generar resumen".
                    task: taskLabel(dict, task).toLowerCase(),
                  })}
                  onClick={() => void run(task)}
                >
                  {suggestions[task] ? dict.ai.regenerate : dict.ai.generate}
                </Button>
              </div>

              <div className={styles.taskBody} aria-live="polite">
                {states[task].error ? (
                  <p className={styles.taskError}>{states[task].error}</p>
                ) : null}
                {suggestions[task] ? (
                  <SuggestionBody
                    suggestion={suggestions[task] as Suggestion}
                    currentPriority={currentPriority}
                    onApplyPriority={onApplyPriority}
                    onUseDraft={onUseDraft}
                  />
                ) : states[task].loading ? (
                  <p className={styles.pending}>{dict.ai.pending}</p>
                ) : states[task].error ? null : (
                  <p className={styles.pending}>{dict.ai.notGenerated}</p>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Names the provider, and says what the local one actually is.
 *
 * The lead sentence is bold and the model name is code, so both notices are
 * painted from parts rather than concatenated — the same reason the invitation
 * preview is. This is the disclosure ADR 0009 governs, so a translation that
 * softened it would be a claim change, not a wording change.
 */
function ProviderNotice({ provider }: { provider: AiProviderInfo }) {
  const dict = useDictionary();

  if (provider.id === 'demo') {
    return <p className={styles.notice}>{dict.ai.noticeDemo}</p>;
  }

  if (provider.id === 'local') {
    return (
      <p className={styles.notice}>
        <strong>{dict.ai.noticeLocalLead}</strong>
        {formatParts(dict.ai.noticeLocalBody).map((piece, index) =>
          'text' in piece ? (
            <span key={index}>{piece.text}</span>
          ) : (
            <code key={index}>{provider.model}</code>
          ),
        )}
      </p>
    );
  }

  return (
    <p className={styles.notice}>
      {formatParts(dict.ai.noticeRemote).map((piece, index) =>
        'text' in piece ? (
          <span key={index}>{piece.text}</span>
        ) : (
          <code key={index}>
            {piece.slot === 'provider' ? provider.id : provider.model}
          </code>
        ),
      )}
    </p>
  );
}

interface Actions {
  currentPriority: TicketPriority;
  onApplyPriority?: (priority: TicketPriority) => Promise<void>;
  onUseDraft?: (text: string) => void;
}

function SuggestionBody({
  suggestion,
  currentPriority,
  onApplyPriority,
  onUseDraft,
}: { suggestion: Suggestion } & Actions) {
  return (
    <div className={styles.result}>
      {suggestion.task === 'summary' ? (
        <SummaryView output={suggestion.output as SummaryOutput} />
      ) : null}
      {suggestion.task === 'classification' ? (
        <ClassificationView
          output={suggestion.output as ClassificationOutput}
        />
      ) : null}
      {suggestion.task === 'priority' ? (
        <PriorityView
          output={suggestion.output as PriorityOutput}
          current={currentPriority}
          onApply={onApplyPriority}
        />
      ) : null}
      {suggestion.task === 'reply' ? (
        <ReplyView
          output={suggestion.output as ReplyOutput}
          onUse={onUseDraft}
        />
      ) : null}
      {/* Prepared answers have no model, no wait and no tokens to report. */}
      {suggestion.provider === 'demo' ? null : (
        <SuggestionMeta suggestion={suggestion} />
      )}
    </div>
  );
}

function SummaryView({ output }: { output: SummaryOutput }) {
  return (
    <>
      <p className={styles.text}>{output.text}</p>
      {output.bullets.length > 0 ? (
        <ul className={styles.bullets}>
          {output.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function ClassificationView({ output }: { output: ClassificationOutput }) {
  const dict = useDictionary();
  const label =
    (dict.aiCategory as Record<string, string>)[output.category] ??
    output.category;
  return (
    <>
      <p className={styles.verdict}>
        <span className={styles.pill}>{label}</span>
        <Confidence value={output.confidence} />
      </p>
      <p className={styles.rationale}>{output.rationale}</p>
    </>
  );
}

function PriorityView({
  output,
  current,
  onApply,
}: {
  output: PriorityOutput;
  current: TicketPriority;
  onApply?: Actions['onApplyPriority'];
}) {
  const dict = useDictionary();
  const [applying, setApplying] = useState(false);
  const suggested = output.priority as TicketPriority;
  const label = dict.ticketPriority[suggested] ?? output.priority;
  return (
    <>
      <p className={styles.verdict}>
        <span className={styles.pill}>{label}</span>
        <Confidence value={output.confidence} />
      </p>
      <p className={styles.rationale}>{output.rationale}</p>
      {suggested === current ? (
        <p className={styles.rationale}>{dict.ai.prioritySame}</p>
      ) : onApply ? (
        <Button
          size="sm"
          loading={applying}
          className={styles.act}
          onClick={() => {
            setApplying(true);
            void onApply(suggested).finally(() => setApplying(false));
          }}
        >
          {format(dict.ai.applyPriority, { priority: label.toLowerCase() })}
        </Button>
      ) : null}
    </>
  );
}

function ReplyView({
  output,
  onUse,
}: {
  output: ReplyOutput;
  onUse?: Actions['onUseDraft'];
}) {
  const dict = useDictionary();
  const { body, followUpQuestion } = output;
  // Some providers already end the draft with the question.
  const draft =
    followUpQuestion && !body.includes(followUpQuestion)
      ? `${body}\n\n${followUpQuestion}`
      : body;
  return (
    <>
      <p className={styles.draft}>{output.body}</p>
      {output.followUpQuestion ? (
        <p className={styles.rationale}>
          {format(dict.ai.followUp, { question: output.followUpQuestion })}
        </p>
      ) : null}
      {onUse ? (
        <Button size="sm" className={styles.act} onClick={() => onUse(draft)}>
          {dict.ai.useDraft}
        </Button>
      ) : null}
    </>
  );
}

/** The provider's own claim about itself, labeled as exactly that. */
function Confidence({ value }: { value: number }) {
  const dict = useDictionary();
  return (
    <span className={styles.confidence}>
      {format(dict.ai.confidence, { percent: Math.round(value * 100) })}
    </span>
  );
}

function SuggestionMeta({ suggestion }: { suggestion: Suggestion }) {
  const dict = useDictionary();
  const when = relativeTime(suggestion.createdAt, dict.common.languageTag);
  const tokens = suggestion.usage
    ? `${suggestion.usage.inputTokens + suggestion.usage.outputTokens} tokens`
    : dict.ai.noTokens;
  return (
    <p className={styles.meta}>
      {suggestion.provider} · {suggestion.model}
      {when ? ` · ${when}` : ''} · {suggestion.latencyMs} ms · {tokens}
    </p>
  );
}
