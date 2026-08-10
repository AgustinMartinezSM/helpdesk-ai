# Sprint 10.9 — The product speaks Spanish, and the wire stops speaking English

Status: **OPEN.** The Definition of Ready below was written and checked against
the repository, and against the Next.js documentation bundled inside the
installed version, before any code.

## Definition of Ready

**Previous dependency complete.** Sprint 10.8 is merged and closed with remote
CI green: run `30927729551` on `9ddff4d`, plus its closing record — `5291d62`.
`main` equals `origin/main`, working tree clean. The last sprint document is
`SPRINT-010.8.md`.

### What the reconnaissance changed, before any code was written

The sprint was budgeted as "translate `apps/web`". Measuring it first replaced
that with three facts, and each one changes the work.

**There are 1,252 user-visible strings and 8,610 words, not the ~380 / ~3,380 a
JSX-text scan finds.** A scan of JSX text nodes alone sees **28% of the strings
and 34% of the words**; the rest live in attributes (`aria-label`, `title`,
`placeholder`), in component props (`label`, `eyebrow`, `lead`, `hint`), and in
`lib` data tables. `lib/product-status.ts` alone is 148 strings and **1,532
words in one file** — 18% of the total.

| Surface                                   | Strings | Words |
| ----------------------------------------- | ------- | ----- |
| Marketing pages + public components       | 521     | 4,569 |
| `lib` (`product-status.ts` = 1,532 words) | 213     | 1,841 |
| Authenticated app                         | 364     | 1,549 |
| Shared components                         | 88      | 285   |
| Auth flow (login, register, join)         | 44      | 196   |
| Root and document metadata                | 22      | 170   |

**Half the interface is written by the backend, and it has no key to translate
on.** `parseError` returns the server's `message` and **33 render sites across
18 screens paint it verbatim**. There are **63 distinct user-visible message
templates** across eight services, and all eight exception filters emit the
same body — `{ statusCode, error, message }` — where `error` is only the HTTP
reason phrase, a restatement of `statusCode` that no client reads. On top of
that, **219 of the 221 `class-validator` decorators rely on the library's
hard-coded English defaults**, and class-validator 0.15.1 has no locale
mechanism at all.

**Hundreds of assertions are bound to the English copy.** Roughly 240–330 spec
call sites assert exact English text — `people.spec.tsx` alone has dozens. How
those are repaired decides whether the suite still tests anything, and
rewriting each one by hand would be that many chances to weaken an assertion.

Two smaller findings that would each have been a defect: `lib/format.ts` pins
**both** `Intl` formatters to `'en'`, so a Spanish interface would print
English dates; and `<html lang="en">` is hardcoded in the root layout.

### The two decisions the project owner made, recorded as theirs

**Scope: the machinery and the product, not the marketing site.** Measured at
8,610 words, "complete internationalization" is not one sprint at this
project's standard. 10.9 builds the layer and translates the **authenticated
app, the auth flow and the shared components** — 496 strings, about 2,030
words — into es-AR and en-US. The marketing corpus (4,569 words of brand voice
authored across Sprints 10.0 and 10.3) is **Sprint 10.10**. Mechanically
translating that copy in the same sprint as a wire-format change across eight
services is where the quality would go.

**The locale is visible in the URL.** `/es/tickets`, `/en/tickets`. This is the
only routing strategy the App Router documents, and it is the right one for a
site whose public half will be shared and indexed.

Those two together decide something the second answer does not say on its own:
**the structural move happens now, in the sprint that owns the architecture,
even though the marketing strings are translated later.** Relocating the route
tree twice would be worse than relocating it once.

### What the official documentation actually says, and where it stops

Verified against the docs **bundled inside the installed package**
(`apps/web/node_modules/next/dist/docs`), which are version-matched to
16.2.12 — not against nextjs.org, which currently ships 16.3.0 docs.

- **The `i18n` config key is Pages-Router only.** It appears nowhere in the App
  Router config reference, and the migration guide states the locale values
  "have been removed because built-in i18n Next.js features are no longer
  necessary in the `app` directory". There is no switch to flip. The Pages
  Router page that documents `i18n` carries **no warning** that it does not
  apply here.
- **Routing is URL-visible or nothing**: "Routing can be internationalized by
  either the sub-path (`/fr/products`) or domain (`my-site.fr/products`)."
- **Detection is `proxy.ts`, not `middleware.ts`** — renamed in v16.0.0
  ("`middleware.ts` to `proxy.ts`"). This repository has neither file today.
- **Every special file moves under `app/[lang]`**, and `lang` arrives through
  `params`. `<html lang>` becomes `{(await params).lang}` in a root layout that
  itself moves into the segment.
- **Localization is explicitly NOT a Next.js feature**: "Changing displayed
  content based on the user's preferred locale … is not something specific to
  Next.js." The documented dictionary is a plain dynamic import behind
  `import 'server-only'`, with `hasLocale` narrowing and `notFound()` on a
  miss. **No library is required, and none will be added.**
- **`next/root-params` is v16.3.0 and we are on 16.2.12.** The module ships in
  the installed package as a compiler placeholder that throws. So `lang` is
  prop-drilled through `params`, which is the documented path for this version.

### The one place this repository leaves the documented path, and why

**The official pattern assumes server components, and all eight authenticated
pages are `'use client'`.** The docs say so in as many words: "Because all
layouts and pages in the `app/` directory default to Server Components, we do
not need to worry about the size of the translation files affecting our
client-side JavaScript bundle size."

That assumption does not hold here, and the consequence is concrete: a client
component cannot import a module marked `import 'server-only'` — it is a build
error, by design.

**The decision: two dictionaries with different delivery, not one.** The
marketing dictionary stays server-only and never reaches the browser, exactly
as documented. The **product** dictionary is loaded by the segment's server
layout and handed to a client context, so the eight client pages read it
synchronously. That puts the product bundle — about 2,030 words — into the
client payload, and that cost is stated rather than discovered later.

Rejected: **converting the eight pages to server components** to stay on the
documented path. They are client components because they hold form state,
optimistic updates and the auth context; rewriting them is a larger and
riskier change than the sprint it would be riding in, and it would be doing it
for a bundle-size reason rather than a product one.

### The wire decision: the server names the fact, the browser says it

**Every domain error gains a stable `code`, emitted beside the existing
`message`.** `{ statusCode, error, code, message }`. The browser maps the code
to a localized sentence and falls back to the server's English prose when it
does not recognise one.

This is not a new idea in this repository — it is the one it already chose, in
the one place it had to. Sprint 9.15's bulk import returns per-row
`{ code: 'email_malformed', value }` and `lib/people.ts` renders it into prose
client-side. The error path is the surface that never got it.

It is also the principle stated three times elsewhere: `ROLE_LABELS` ("the key
is data in `memberships.role_template`, the label is presentation"), the
`labelEsAr`/`labelEnUs` pair on field definitions, and ADR 0016's rule that the
UI says "cashier station 2" where the model says "operational station".

Rejected: **the services localize, using `Accept-Language`.** It needs a
translation table inside every service and the header plumbed through the
gateway and the BFF; it puts presentation inside the domain, which this
repository has refused every time it came up; and it makes a message's language
depend on which service happened to throw.

**`class-validator` cannot be localized in place** — 0.15.1 has no locale
mechanism, and 219 of 221 decorators use library defaults. A custom
`exceptionFactory` on the shared `ValidationPipe` turns those into
`{ code: 'validation.failed', fields: [...] }`, which the browser renders. The
English strings remain in the body for developers and logs.

### The seams this must compose with rather than replace

- **`roleLabel` / `globalRoleLabel`** already put the label in the browser. The
  locale layer slots in behind them untouched; their maps become dictionary
  lookups.
- **`labelEsAr` / `labelEnUs`** is a **complete and unconsumed** bilingual path
  — Postgres column through Prisma, domain, controller, gateway and BFF — with
  the only missing piece an `apps/web` caller. Sprint 9.6 built it so that i18n
  would be "content, not schema churn". This sprint is when that pays.
- **The `language` column** is named `language` (not "preferred language") and
  it **does** have a reader and a writer, `GET`/`PATCH /users/me`, reachable
  through the BFF. What is missing is an `apps/web` caller and any consumer of
  the value. It becomes the signed-in source of truth; a cookie carries the
  choice for anonymous visitors and seeds the first paint.
- **`helpi-hints.ts`** is already es-AR and is the model for how the new bundle
  is TESTED — see below.

### The testing decision, which is the largest hidden cost

**The existing suites run under a pinned locale, and the es-AR bundle is tested
by its properties.** Rewriting 240–330 assertions into Spanish would leave the
English bundle untested and would be that many opportunities to weaken a check.
Pinning the locale keeps every existing assertion doing exactly what it does
today.

What then proves the Spanish exists is the `helpi.spec.tsx` model, which this
repository already trusts: it tests the **corpus** for properties — voseo and
not tuteo (`contá|pegá|invitá|usá|empezá`), forbidden vocabulary, a few
rendered strings — rather than enumerating every message. The new bundle gets
the same treatment, plus a **completeness test in both directions**: every key
in one bundle exists in the other, with no orphans. That is the machinery
`brand-strategy.md` meant when it said the rest of the product waits "until the
machinery exists to keep two languages in step".

### The invariants this stresses, and how each is met

| Invariant                                         | How                                                                                                |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| No page hard-codes a capability status (ADR 0009) | Status VALUES stay keys; only labels translate, and `claim-truth.spec` is extended to both bundles |
| A translation can never change a CLAIM            | `product-status.ts` copy is out of scope this sprint; its labels move in 10.10 under that spec     |
| The key is data, the label is presentation        | Extended to errors: the code travels, the sentence is chosen in the browser                        |
| An unknown value fails safe                       | An unrecognised error code falls back to the server's English prose, never to a blank              |
| The two languages cannot drift                    | Bidirectional completeness test between bundles, plus corpus property tests for es-AR              |
| No new runtime dependency                         | The documented dictionary pattern is a dynamic import; no i18n library is added                    |

### The four failures this is most likely to produce

**A 404 page that no longer catches anything.** Sprint 10.2 put `not-found.tsx`
and `error.tsx` at the ROOT deliberately, because "a URL that matches no route
does not match a route group either". Under `app/[lang]` they sit behind a
segment, so `/garbage` reaches them only if the proxy rewrites it first. The
proxy's matcher and the 404 have to be verified together, **in a browser**, on
a path with no locale.

**Every public URL changes.** 53 files move. `opengraph-image`, document
metadata and any absolute link have to move with them, and a redirect from the
old shape is the difference between a tidy change and a broken bookmark.

**Two Next.js versions coexist in this workspace.** The root declares `~16.1.6`
(resolved 16.1.7) and `apps/web` declares `~16.2.12`. A capability check run
from the repository root reads the **wrong version**. Every verification in
this sprint is done from `apps/web`.

**A translated string that is actually a claim.** The copy rules of Sprints
10.0 and 10.3 apply to Spanish exactly as they do to English, and a translator
reaching for a stronger word is a claim change that no type checks.

## What this sprint is, and is not

**In scope:** `app/[lang]` and the route-tree move; `proxy.ts` detection and
redirect; the dictionary layer (server-only for marketing, context-delivered
for the product); `<html lang>` and `generateStaticParams`; locale-aware `Intl`
formatters; the `language` column wired to `apps/web` and a cookie for
anonymous visitors; the error `code` on all eight filters plus the validation
`exceptionFactory`; the browser's code-to-sentence map with English fallback;
es-AR and en-US for the authenticated app, the auth flow and shared components;
the locale-pinned test harness, the corpus property tests and the bidirectional
completeness test; an ADR; and the documentation sweep.

**Out of scope, and deliberately:**

- **The marketing corpus** — 4,569 words of brand voice, and `product-status.ts`
  with it. Sprint 10.10. The pages move under `[lang]` and keep their English.
- **Converting the authenticated pages to server components**, which is the
  larger refactor this sprint would otherwise be smuggling.
- **Adding an i18n library.** The documented pattern needs none.
- **Upgrading Next to 16.3.x for `next/root-params`.** Prop-drilling `lang` is
  the documented path for the installed version; a framework upgrade is its own
  change with its own risk.
- **A third language.** The bundle shape supports one; nothing is built for it.
- **Localizing persisted prose** — three notification templates and stored AI
  output are written at generation time and are not re-rendered.

## Definition of Done

- A person signed in with `language = 'es-AR'` sees the authenticated product
  in Spanish, including dates and numbers, with `<html lang="es-AR">`.
- Switching to English changes the URL, the copy and the formatters, and the
  choice survives a reload — from the column when signed in, the cookie when
  not.
- A refused action shows a Spanish sentence chosen from the server's `code`,
  and an unrecognised code still shows something real rather than a blank.
- A validation failure shows Spanish field messages rather than
  `class-validator` English.
- `/garbage`, with no locale in the path, still renders the 404 — verified in a
  browser.
- Every existing assertion still runs, under a pinned locale, unchanged in
  meaning; the es-AR bundle is covered by corpus property tests; and a missing
  key in either bundle fails the suite.
- No i18n library appears in `package.json`.
- The sprint record states what is still English and why, without calling the
  sprint complete internationalization.
- Full gate, focused Conventional Commits, `--ff-only` to `main`, remote CI
  green on the final HEAD, clean tree, and `CURRENT-HANDOFF.md` naming the next
  exact action.
