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
