import { notFound } from 'next/navigation';

/**
 * Turns "no route matched" into "a route matched and said not-found", so the
 * project's own 404 renders inside the real layout (Sprint 10.9).
 *
 * WHY THIS EXISTS, because it looks like a no-op and deleting it would look
 * safe. `not-found.tsx` handles a `notFound()` thrown inside its segment, and
 * the ROOT `app/not-found.tsx` additionally handles URLs that match nothing at
 * all. Moving the root layout under `app/[lang]` takes that root away: an
 * unmatched path then reaches no segment, so Next renders its own bare page —
 * no layout, no `<html lang>`, no `data-theme`. Verified in a browser before
 * this file existed: `/esto-no-existe` was redirected to `/es/esto-no-existe`
 * correctly and still answered with the framework's default 404.
 *
 * Next documents `global-not-found.tsx` for exactly this case — its own page
 * names "your root layout is defined using top-level dynamic segments" as one
 * of the two situations it is for — but it is EXPERIMENTAL and it bypasses the
 * layout, so it would have to re-import the global stylesheet, the font and
 * the theme attribute that Sprint 10.8 spent a browser pass getting right. A
 * catch-all route needs none of that: the request matches, the layout renders,
 * and `notFound()` hands over to the segment's own `not-found.tsx`.
 *
 * It is the LAST route considered, so it can never shadow a real one — a
 * catch-all loses to every static and dynamic sibling by Next's own
 * specificity order.
 */
export default function UnmatchedPage(): never {
  notFound();
}
