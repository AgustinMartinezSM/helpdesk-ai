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
