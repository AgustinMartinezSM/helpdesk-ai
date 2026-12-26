import type { LocaleSegment } from '../locale';
import { enUS, type ProductDictionary } from './en-US';
import { esAR } from './es-AR';

export type { ProductDictionary } from './en-US';

/**
 * The product dictionary for a locale.
 *
 * NOT `import 'server-only'`, and NOT a dynamic import, which is where this
 * deliberately parts company with the official Next.js guide. That guide loads
 * dictionaries only on the server and says why: "Because all layouts and pages
 * in the `app/` directory default to Server Components, we do not need to
 * worry about the size of the translation files affecting our client-side
 * JavaScript bundle size."
 *
 * That premise does not hold here. All eight authenticated pages are
 * `'use client'` — they hold form state, optimistic updates and the auth
 * context — so the strings they render must reach the browser. A module
 * marked `server-only` imported from a client component is a build error, by
 * design.
 *
 * So the product dictionary is an ordinary module, loaded by the `(app)`
 * segment's server layout and handed down through a context. The cost is
 * stated rather than discovered: roughly two thousand words of copy ride in
 * the client payload of the authenticated app. It does NOT ride in the
 * marketing pages' payload, because they are server components under a
 * different segment and their dictionary — Sprint 10.10's — will be the
 * server-only kind the guide describes.
 *
 * A static record rather than dynamic imports for the same reason: with both
 * languages already in the bundle, deferring one buys nothing and costs a
 * suspense boundary in a layout.
 */
const DICTIONARIES: Record<LocaleSegment, ProductDictionary> = {
  en: enUS,
  es: esAR,
};

export function getProductDictionary(locale: LocaleSegment): ProductDictionary {
  return DICTIONARIES[locale];
}

/**
 * Fills `{name}` placeholders in a dictionary string.
 *
 * Deliberately the smallest thing that works: no pluralisation, no number or
 * date formatting, no nesting. Dates and numbers go through `lib/format.ts`,
 * which takes the language tag, and inventing a second formatting path here
 * would be how the two start disagreeing.
 *
 * A placeholder with no matching value is LEFT IN PLACE rather than blanked.
 * `At least {min} characters` reads as an obvious bug; `At least  characters`
 * reads as prose somebody wrote badly, and only one of those gets reported.
 */
export function format(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}

/**
 * A ticket history entry, in the reader's language.
 *
 * Takes the dictionary rather than reading a context, for the reason
 * `roleLabel` does: it is a pure mapping. An action the server invents later
 * falls back to ITSELF — visible and reportable — rather than to a blank or to
 * a word this map guessed at.
 *
 * It replaces a `humanizeAction` helper that turned `status_changed` into
 * "Status changed" by swapping underscores and capitalising. That is not
 * translation, it is English-shaped string surgery, and it would have left the
 * timeline in English on a Spanish page.
 */
export function historyLabel(
  dictionary: ProductDictionary,
  action: string,
): string {
  return (dictionary.ticketHistory as Record<string, string>)[action] ?? action;
}

function fromTo(detail: string, names: Record<string, string>): string {
  return detail
    .split(' -> ')
    .map((key) => names[key] ?? key)
    .join(' → ');
}

/**
 * The rest of a history entry, or null when the label already says it all.
 *
 * The service stores details for auditing: status keys, user ids, the
 * internal/public flag. None of those are words for a reader, and an id
 * nobody can look up is noise, so each shape is rephrased here.
 */
export function historyDetail(
  dictionary: ProductDictionary,
  entry: { action: string; detail: string | null },
): string | null {
  const { action, detail } = entry;
  const words = dictionary.ticketHistoryDetail;
  if (!detail) {
    return null;
  }
  if (action === 'status_changed') {
    return fromTo(detail, dictionary.ticketStatus);
  }
  if (action === 'priority_changed') {
    return fromTo(detail, dictionary.ticketPriority);
  }
  if (action === 'comment_added') {
    return detail === 'internal' ? words.internal : null;
  }
  if (action === 'assigned') {
    if (detail === 'unassigned') return words.fromPerson;
    if (detail === 'unrouted from support team') return words.fromTeam;
    if (detail.startsWith('routed to support team')) return words.toTeam;
    return words.toPerson;
  }
  return detail;
}

/**
 * An AI task's name and its one-line hint, in the reader's language.
 *
 * These were two module-level `Record<SuggestionTask, string>` maps in
 * ai-suggestions.tsx. They read from the dictionary now for the reason the
 * status and role maps do — the task key is what the service stores, the words
 * are presentation — and they take the dictionary rather than a context so
 * they stay pure.
 */
export function taskLabel(
  dictionary: ProductDictionary,
  task: 'summary' | 'classification' | 'priority' | 'reply',
): string {
  return {
    summary: dictionary.ai.taskSummary,
    classification: dictionary.ai.taskClassification,
    priority: dictionary.ai.taskPriority,
    reply: dictionary.ai.taskReply,
  }[task];
}

export function taskHint(
  dictionary: ProductDictionary,
  task: 'summary' | 'classification' | 'priority' | 'reply',
): string {
  return {
    summary: dictionary.ai.hintSummary,
    classification: dictionary.ai.hintClassification,
    priority: dictionary.ai.hintPriority,
    reply: dictionary.ai.hintReply,
  }[task];
}

/**
 * A template split into its literal parts and its placeholder names, for the
 * sentences whose values are EMPHASISED rather than merely inserted.
 *
 * The invitation preview is the reason: "**Acme** invited you to join as
 * **Technician**." The alternative was to store the sentence in three pieces
 * and concatenate them in JSX, which is how a translation loses the ability to
 * reorder — and Spanish reorders. Here the whole sentence stays one
 * translatable string and the caller decides how to paint each slot.
 */
export function formatParts(
  template: string,
): Array<{ text: string } | { slot: string }> {
  return template
    .split(/(\{\w+\})/)
    .filter((piece) => piece !== '')
    .map((piece) =>
      /^\{\w+\}$/.test(piece) ? { slot: piece.slice(1, -1) } : { text: piece },
    );
}
