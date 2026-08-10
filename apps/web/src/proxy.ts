import { NextResponse, type NextRequest } from 'next/server';
import {
  DEFAULT_LOCALE_SEGMENT,
  LOCALE_COOKIE,
  isLocaleSegment,
  localeFromAcceptLanguage,
  localeSegmentOf,
} from './lib/locale';

/**
 * Puts a language on every path that does not have one (Sprint 10.9).
 *
 * It is `proxy.ts`, not `middleware.ts`: the filename was renamed in Next
 * 16.0.0 ("The `middleware` filename is deprecated, and has been renamed to
 * `proxy` to clarify network boundary and routing focus"). It sits beside
 * `app/` inside `src/`, which the file-convention docs call for when the
 * project uses a `src` folder.
 *
 * WHY THIS FILE CARRIES THE 404 AS WELL AS THE REDIRECT. With the root layout
 * inside `app/[lang]`, a request for a path with no locale matches no route at
 * all, so `[lang]/not-found.tsx` never renders and the framework falls back to
 * its own bare page. Next documents an answer for exactly this case —
 * `global-not-found.tsx`, whose own docs name "your root layout is defined
 * using top-level dynamic segments" as one of the two situations it exists
 * for — but it is EXPERIMENTAL and it bypasses the layout, so it would have to
 * re-import the global stylesheet, the font and the theme attribute that
 * Sprint 10.8 spent a browser pass getting right.
 *
 * So the redirect is total instead: every path that reaches the app leaves
 * here with a locale, which means `/anything-wrong` becomes
 * `/es/anything-wrong` and lands on the segment's own `not-found.tsx`, inside
 * the real layout. That is a non-experimental answer, and it is only correct
 * as long as the matcher below excludes nothing that a person can type.
 */
export function proxy(request: NextRequest): NextResponse | undefined {
  const { pathname } = request.nextUrl;

  if (localeSegmentOf(pathname)) {
    return undefined;
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${resolveLocale(request)}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

/**
 * The remembered choice first, the browser's preference second, the product's
 * primary language last.
 *
 * The signed-in person's `language` column is NOT read here, and that is
 * deliberate: this runs before any session is resolved, and reaching for one
 * would put an authenticated call in front of every anonymous page load. The
 * cookie is what the product writes when a signed-in person's preference is
 * known, so the column reaches this decision through it rather than around it.
 */
function resolveLocale(request: NextRequest): string {
  const remembered = request.cookies.get(LOCALE_COOKIE)?.value;
  if (remembered && isLocaleSegment(remembered)) {
    return remembered;
  }
  return (
    localeFromAcceptLanguage(request.headers.get('accept-language')) ??
    DEFAULT_LOCALE_SEGMENT
  );
}

export const config = {
  /*
   * Everything except Next's own internals and files that are served by path.
   *
   * `_next` covers the build output. The file-extension exclusion keeps
   * `/icon.svg`, `/opengraph-image` and anything else addressed as a file from
   * being redirected into a locale it has no business having — a redirected
   * favicon is a 404 that looks like a caching problem.
   *
   * Nothing a PERSON can type is excluded, which is the property the 404
   * depends on.
   */
  matcher: ['/((?!_next|.*\\.[a-zA-Z0-9]+$).*)'],
};
