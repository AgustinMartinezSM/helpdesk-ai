'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';
import {
  DEFAULT_LOCALE_SEGMENT,
  localeSegmentOf,
  withLocale,
  withoutLocale,
} from '../lib/locale';

/**
 * The current locale, taken from the URL rather than from a context.
 *
 * The URL is the source of truth once the locale is a path segment (Sprint
 * 10.9), so a context would be a second copy of a fact the router already
 * holds — and the two could disagree during a navigation. `usePathname` works
 * during server rendering of a client component as well as in the browser, so
 * the first paint agrees with the URL that produced it.
 */
export function useLocale() {
  return localeSegmentOf(usePathname()) ?? DEFAULT_LOCALE_SEGMENT;
}

/**
 * The path WITHOUT its locale, for anything that matches on a route.
 *
 * This is the hook that stops a whole class of silent breakage. Helpi keys
 * its hints on `/tickets` and the public nav marks its current link by
 * comparing against `/how-it-works`; under a locale segment both receive
 * `/es/tickets` and match nothing at all. Nothing would throw, no test that
 * calls the lookup directly would fail, and the guidance would simply stop
 * appearing.
 */
export function useBarePathname() {
  return withoutLocale(usePathname());
}

/**
 * `next/link` with the locale kept.
 *
 * Every internal link goes through this. Leaving the hrefs bare and letting
 * the proxy redirect would work, and it would turn every client-side
 * navigation into a server round trip plus a redirect — the router would ask
 * for a route that no longer exists.
 *
 * It is a client component so that a SERVER page can render it without
 * threading `params.lang` down to every call site; seven of the nineteen
 * files that emit links are server components, and prop-drilling a locale
 * through their prose would be a worse change than this one.
 *
 * External and non-path hrefs pass through untouched: `mailto:`, `https:` and
 * `#anchor` are not routes, and prefixing them would break them.
 */
export function LocaleLink({
  href,
  ...rest
}: ComponentProps<typeof Link> & { href: string }) {
  const locale = useLocale();
  const localized = href.startsWith('/') ? withLocale(href, locale) : href;
  return <Link href={localized} {...rest} />;
}
