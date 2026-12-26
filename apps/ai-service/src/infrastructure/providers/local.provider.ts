import type {
  AiProvider,
  AiProviderOutput,
  AiTaskRequest,
} from '../../application/ports/ai-provider';
import {
  SUGGESTION_CATEGORIES,
  TICKET_PRIORITIES,
  type SuggestionCategory,
  type TicketContext,
  type TicketPriority,
} from '../../domain/suggestion';
import { PHRASES, type Phrases } from './local.phrases';
import { OUTPUT_LIMITS } from '../../domain/suggestion-outputs';

/**
 * The local provider: keyword matching and templates, no network, no cost.
 *
 * It exists so the whole path — read ticket, build context, answer,
 * validate, store, display — is real and testable before a model provider
 * is chosen (ADR 0010). It is a genuine implementation of the port, and it
 * is deliberately not disguised as one: `id` is `local`, `model` is
 * `heuristics-v1`, `usage` is null because no tokens were spent, and both
 * are stored on every suggestion and shown in the UI. Nobody should ever
 * mistake this output for a language model's.
 *
 * Determinism is the property that makes it useful in CI: the same context
 * always produces the same answer, so specs assert content rather than
 * shape. `limits.timeoutMs` is irrelevant here — the work is synchronous
 * string handling — and is honored trivially by finishing immediately.
 */

/**
 * Signals per category, ordered by how specific they are within a category.
 * The category order in SUGGESTION_CATEGORIES also breaks scoring ties, so
 * two categories with equal evidence always resolve the same way.
 */
const CATEGORY_SIGNALS: Record<SuggestionCategory, readonly string[]> = {
  access: [
    'password',
    'sign in',
    'signin',
    'sign-in',
    'log in',
    'login',
    'locked out',
    'locked',
    'mfa',
    '2fa',
    'permission',
    'access',
    'credential',
    'reset',
    'account',
    'contraseña',
    'clave',
    'no puedo entrar',
    'no me deja entrar',
    'iniciar sesión',
    'usuario',
    'permiso',
    'bloquead',
    'mi cuenta',
  ],
  hardware: [
    'laptop',
    'printer',
    'monitor',
    'screen',
    'keyboard',
    'mouse',
    'battery',
    'docking',
    'dock',
    'headset',
    'hard drive',
    'disk',
    'hardware',
    'charger',
    'impresora',
    'imprime',
    'tóner',
    'pantalla',
    'teclado',
    'batería',
    'cargador',
    'posnet',
    'lector de códigos',
    'computadora',
    'notebook',
    'balanza',
  ],
  software: [
    'install',
    'installation',
    'update',
    'upgrade',
    'crash',
    'crashes',
    'freezes',
    'application',
    'app ',
    'license',
    'excel',
    'word',
    'browser',
    'software',
    'version',
    'plugin',
    'instalar',
    'actualizar',
    'programa',
    'sistema',
    'se cuelga',
    'se tilda',
    'licencia',
    'planilla',
  ],
  network: [
    'wifi',
    'wi-fi',
    'vpn',
    'network',
    'connection',
    'internet',
    'dns',
    'proxy',
    'ethernet',
    'offline',
    'timeout',
    'unreachable',
    'conexión',
    'no conecta',
    'la red',
    'sin red',
    'sin internet',
    'repetidor',
    'router',
    'cable de red',
  ],
  billing: [
    'invoice',
    'billing',
    'payment',
    'charge',
    'subscription',
    'refund',
    'purchase order',
    'quote',
    'renewal',
    'factura',
    'facturación',
    'reintegro',
    'suscripción',
    'presupuesto',
    'vencimiento',
    'abono',
  ],
  // Never matched directly: 'other' is what no evidence resolves to.
  other: [],
};

/** Signals that a ticket is blocking work right now. */
const CRITICAL_SIGNALS = [
  'outage',
  'production down',
  'data loss',
  'security incident',
  'breach',
  'nobody can',
  'everyone is',
  'whole team',
  'nadie puede',
  'no podemos cobrar',
  'no podemos vender',
  'no podemos trabajar',
  'todas las cajas',
  'todo el local',
  'se perdieron datos',
] as const;

const URGENT_SIGNALS = [
  'urgent',
  'asap',
  'immediately',
  'critical',
  'blocked',
  'cannot work',
  'can not work',
  "can't work",
  'deadline',
  'urgente',
  'cuanto antes',
  'lo antes posible',
  'no puedo trabajar',
  'no puedo cobrar',
  'estoy parad',
  'para hoy',
  'today',
] as const;

const RELAXED_SIGNALS = [
  'no rush',
  'when you have time',
  'whenever',
  'low priority',
  'not urgent',
  'nice to have',
  'no hay apuro',
  'sin apuro',
  'no es urgente',
  'cuando puedas',
  'cuando puedan',
  'cuando tengan tiempo',
] as const;

export class LocalHeuristicProvider implements AiProvider {
  readonly id = 'local';
  readonly model = 'heuristics-v1';

  async run(request: AiTaskRequest): Promise<AiProviderOutput> {
    const { task, context } = request;
    const say = PHRASES[request.language];
    const data =
      task === 'summary'
        ? summarize(context, say)
        : task === 'classification'
          ? classify(context, say)
          : task === 'priority'
            ? suggestPriority(context, say)
            : draftReply(context, say);

    // No tokens were spent, and saying otherwise would corrupt the cost
    // reporting this field exists for.
    return { data, model: this.model, usage: null };
  }
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

function summarize(context: TicketContext, say: Phrases) {
  const { category } = scoreCategories(context);
  const label = say.categories[category];
  const status = say.statuses[context.status];
  const priority = say.priorities[context.currentPriority];
  const opening = firstSentence(context.description) || say.noDescription;
  const requesterMessages = context.messages.filter(
    (message) => message.authorRole === 'requester',
  ).length;
  const latest = context.messages.at(-1);

  const text = clamp(
    [
      `${context.title.replace(/\.$/, '')}: ${opening}`,
      say.standing(status, priority, label),
      latest
        ? say.thread(
            requesterMessages,
            context.messages.length - requesterMessages,
            say.roles[latest.authorRole],
          )
        : say.noReplies,
    ].join(' '),
    OUTPUT_LIMITS.summaryText,
  );

  const bullets = [
    say.reported(clamp(opening, OUTPUT_LIMITS.bullet - 12)),
    say.statusLine(status, priority),
    say.readsAs(label),
    latest
      ? say.latest(
          say.roles[latest.authorRole],
          clamp(firstSentence(latest.body), OUTPUT_LIMITS.bullet - 40),
        )
      : say.noRepliesYet,
    context.truncated ? say.truncated : '',
  ].filter((bullet) => bullet.length > 0);

  return { text, bullets: bullets.slice(0, OUTPUT_LIMITS.bullets) };
}

function classify(context: TicketContext, say: Phrases) {
  const { category, top, total, matched } = scoreCategories(context);

  // A share-of-evidence score, not a probability. It is reported as the
  // provider's own confidence and never used to apply anything.
  const confidence =
    total === 0
      ? 0.2
      : round2(Math.min(0.9, 0.4 + 0.2 * (top / total) + 0.05 * top));

  const rationale =
    matched.length === 0
      ? say.noKeywords
      : say.keywords(say.categories[category], matched.slice(0, 4).join(', '));

  return {
    category,
    confidence,
    rationale: clamp(rationale, OUTPUT_LIMITS.rationale),
  };
}

function suggestPriority(context: TicketContext, say: Phrases) {
  const haystack = haystackOf(context);
  const found = (signals: readonly string[]) =>
    signals.filter((signal) => haystack.includes(plain(signal)));
  const critical = found(CRITICAL_SIGNALS);
  const relaxed = found(RELAXED_SIGNALS);
  // "Not urgent" and "no es urgente" contain the opposite signal.
  const urgent = found(URGENT_SIGNALS).filter(
    (signal) => !relaxed.some((phrase) => phrase.includes(signal)),
  );

  if (critical.length > 0) {
    return {
      priority: 'urgent' as TicketPriority,
      confidence: 0.65,
      rationale: clamp(
        say.stopped(critical.join(', ')),
        OUTPUT_LIMITS.rationale,
      ),
    };
  }

  if (urgent.length > 0) {
    return {
      priority: raise(context.currentPriority),
      confidence: 0.5,
      rationale: clamp(
        say.urgentWording(
          urgent.slice(0, 3).join(', '),
          say.priorities[context.currentPriority],
        ),
        OUTPUT_LIMITS.rationale,
      ),
    };
  }

  if (relaxed.length > 0) {
    return {
      priority: lower(context.currentPriority),
      confidence: 0.45,
      rationale: clamp(
        say.canWait(relaxed.slice(0, 3).join(', ')),
        OUTPUT_LIMITS.rationale,
      ),
    };
  }

  return {
    priority: context.currentPriority,
    confidence: 0.3,
    rationale: say.noSignals,
  };
}

function draftReply(context: TicketContext, say: Phrases) {
  const { category } = scoreCategories(context);
  const staffMessages = context.messages.filter(
    (message) => message.authorRole === 'staff',
  ).length;
  const conversationUnderway = staffMessages >= 2;

  // The title is quoted rather than spliced into the sentence: a ticket
  // title is someone else's words and rarely fits a template grammatically.
  const acknowledgement =
    staffMessages === 0
      ? say.thanks(clamp(firstSentence(context.title), 120))
      : say.thanksAgain;
  const nextStep =
    context.status === 'resolved'
      ? say.resolved
      : context.status === 'in_progress'
        ? say.working
        : say.pickingUp;
  const question = conversationUnderway ? null : say.questions[category];

  return {
    body: clamp(
      [acknowledgement, nextStep, question].filter(Boolean).join('\n\n'),
      OUTPUT_LIMITS.replyBody,
    ),
    followUpQuestion: question
      ? clamp(question, OUTPUT_LIMITS.followUpQuestion)
      : null,
  };
}

// ---------------------------------------------------------------------------
// Shared heuristics
// ---------------------------------------------------------------------------

interface CategoryScore {
  category: SuggestionCategory;
  /** Number of distinct signals matched for the winning category. */
  top: number;
  /** Number of distinct signals matched across all categories. */
  total: number;
  matched: string[];
}

function scoreCategories(context: TicketContext): CategoryScore {
  const haystack = haystackOf(context);
  let best: SuggestionCategory = 'other';
  let bestMatches: string[] = [];
  let total = 0;

  for (const category of SUGGESTION_CATEGORIES) {
    const matches = CATEGORY_SIGNALS[category].filter((signal) =>
      haystack.includes(plain(signal)),
    );
    total += matches.length;
    // Strictly greater keeps the first category in vocabulary order on a
    // tie, which is what makes the result reproducible.
    if (matches.length > bestMatches.length) {
      best = category;
      bestMatches = matches;
    }
  }

  return {
    category: bestMatches.length === 0 ? 'other' : best,
    top: bestMatches.length,
    total,
    matched: bestMatches,
  };
}

function haystackOf(context: TicketContext): string {
  return plain(
    [
      context.title,
      context.description,
      ...context.messages.map((message) => message.body),
    ].join(' \n '),
  );
}

/** Lower case and no accents: people in a hurry write "conexion". */
function plain(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

function firstSentence(text: string): string {
  const trimmed = text.trim();
  const match = /^(.*?[.!?])(\s|$)/s.exec(trimmed);
  const sentence = (match?.[1] ?? trimmed).replace(/\s+/g, ' ');
  return sentence;
}

function raise(priority: TicketPriority): TicketPriority {
  const index = TICKET_PRIORITIES.indexOf(priority);
  return TICKET_PRIORITIES[Math.min(index + 1, TICKET_PRIORITIES.length - 1)];
}

function lower(priority: TicketPriority): TicketPriority {
  const index = TICKET_PRIORITIES.indexOf(priority);
  return TICKET_PRIORITIES[Math.max(index - 1, 0)];
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Hard cut to a schema limit. The schemas reject anything longer, so this
 * is the adapter keeping its own promises rather than a safety net. */
function clamp(text: string, max: number): string {
  const trimmed = text.trim();
  return trimmed.length <= max ? trimmed : `${trimmed.slice(0, max - 1)}…`;
}
