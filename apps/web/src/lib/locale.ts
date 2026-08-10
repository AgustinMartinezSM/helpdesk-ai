/**
 * The interface's languages, and the one place that knows how a URL segment
 * relates to a language tag.
 *
 * TWO VOCABULARIES ON PURPOSE, and conflating them is the mistake this module
 * exists to prevent. `es` is a URL SEGMENT — short, typed by people, shared in
 * links. `es-AR` is a BCP 47 LANGUAGE TAG — what `<html lang>` must carry and
 * what `Intl` needs to format a date the way Buenos Aires writes it. The
 * official Next.js example puts the full tag in the URL (`/en-US/products`);
 * this product puts the short one there because the URL is read by people.
 *
 * es-AR is the product's primary language (Sprint 10.1's owner decision,
 * recorded in docs/architecture/brand-strategy.md), which is why it is the
 * default rather than English.
 *
 * NO IMPORTS. This module is read by the proxy (Node runtime), by server
 * components and by client components alike, and anything it dragged in would
 * be dragged into all three.
 */

/** URL segments, in the order a picker should offer them. */
export const LOCALE_SEGMENTS = ['es', 'en'] as const;

export type LocaleSegment = (typeof LOCALE_SEGMENTS)[number];

/** The segment used when nothing else decides — the primary language. */
export const DEFAULT_LOCALE_SEGMENT: LocaleSegment = 'es';

/**
 * Segment to BCP 47 tag. `<html lang>` and both `Intl` formatters take the
 * tag, never the segment: `Intl.DateTimeFormat('es')` is not wrong so much as
 * unanswerable — it has no country, so it cannot know which of several date
 * orders to use.
 */
const LANGUAGE_TAGS: Record<LocaleSegment, string> = {
  es: 'es-AR',
  en: 'en-US',
};

export function isLocaleSegment(value: string): value is LocaleSegment {
  return (LOCALE_SEGMENTS as readonly string[]).includes(value);
}

export function languageTagOf(segment: LocaleSegment): string {
  return LANGUAGE_TAGS[segment];
}

/**
 * The segment a path starts with, or null when it starts with none.
 *
 * Deliberately strict about the boundary: `/estado` does NOT begin with the
 * `es` locale, and a check written as `startsWith('/es')` would say it does.
 */
export function localeSegmentOf(
  pathname: string | null | undefined,
): LocaleSegment | null {
  // `usePathname()` is TYPED as returning a string and returns null when
  // there is no router above the component — which is every jsdom render in
  // the spec suite. Tolerating it here rather than at each call site keeps a
  // missing router from reading like a missing locale.
  const first = pathname?.split('/')[1] ?? '';
  return isLocaleSegment(first) ? first : null;
}

/**
 * The path with its locale segment removed — what route matching should use.
 *
 * Everything that compares a path against a route MUST go through this.
 * Helpi keys its hints on `/tickets` and the public nav marks its active link
 * the same way; under a locale segment both receive `/es/tickets` and would
 * silently match nothing, while their specs — which call the lookup directly —
 * would keep passing.
 */
export function withoutLocale(pathname: string | null | undefined): string {
  if (!pathname) {
    return '/';
  }
  const segment = localeSegmentOf(pathname);
  if (!segment) {
    return pathname;
  }
  const rest = pathname.slice(segment.length + 1);
  return rest.startsWith('/') ? rest : `/${rest}`;
}

/**
 * The path under a locale. Used by every internal link, because relying on the
 * proxy to redirect `/tickets` would turn each client-side navigation into a
 * server round trip.
 *
 * Idempotent: a path that already carries a locale is re-prefixed with the one
 * asked for rather than accumulating segments.
 */
export function withLocale(pathname: string, segment: LocaleSegment): string {
  const bare = withoutLocale(pathname);
  return bare === '/' ? `/${segment}` : `/${segment}${bare}`;
}

/**
 * Best match for an `Accept-Language` header, or null.
 *
 * Deliberately small rather than a full RFC 4647 lookup: the product ships two
 * languages, so quality ordering and wildcards buy nothing a first-match scan
 * does not. It reads the PREFIX, so `es-419` and `es-ES` both resolve to `es`
 * — a Spanish speaker gets Spanish even though the product only writes es-AR.
 */
export function localeFromAcceptLanguage(
  header: string | null | undefined,
): LocaleSegment | null {
  if (!header) {
    return null;
  }
  for (const part of header.split(',')) {
    const tag = part.split(';')[0]?.trim().toLowerCase();
    if (!tag) {
      continue;
    }
    const prefix = tag.split('-')[0] ?? '';
    if (isLocaleSegment(prefix)) {
      return prefix;
    }
  }
  return null;
}

/**
 * Where the choice is remembered for somebody who is not signed in.
 *
 * NOT httpOnly, unlike the session cookies: the browser has to read it too, so
 * the first client render agrees with the server's. It carries no identity —
 * the same reasoning that lets the theme live in localStorage — but it is a
 * cookie rather than storage because the SERVER decides the redirect, and
 * localStorage is invisible to it.
 *
 * For somebody signed in, the profile's `language` column wins; this is the
 * anonymous fallback and the seed for the first paint.
 */
export const LOCALE_COOKIE = 'helpdesk.locale';
