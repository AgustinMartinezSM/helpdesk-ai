# ADR 0027: Limits on AI use, counted in Redis

Status: **Accepted** (2026-12-26).

## Context

Any member of staff could ask for AI answers without end. With Gemini
connected, that is money or, on a free tier, a quota that one person can use up
for everybody. Reading a whole ticket already takes four requests at once.

## Decision

ai-service counts every request for an answer before it calls the provider:

| Limit            | Default | Variable                        |
| ---------------- | ------- | ------------------------------- |
| Per person       | 40/hour | `AI_LIMIT_PER_PERSON_HOUR`      |
| Per organization | 200/day | `AI_LIMIT_PER_ORGANIZATION_DAY` |

- **In Redis**, so the count is shared if the service runs more than once and
  survives a restart of the service.
- **Checked and counted in one Lua script.** With a separate check, the four
  requests that arrive together would all see the last free use.
- **A refused request is not counted**, so a person over their limit does not
  use up their company's.
- **After reading the ticket and before the provider.** A ticket that cannot be
  read costs nothing. A provider that fails does count, since the call may have
  been charged.
- **The answer is a 429** with a code for each limit and the seconds left. The
  screen says when it can be asked again.

## If Redis is down

AI requests are refused with a 503 within a second or so, and the screen says
the ticket itself still works. Letting them through would remove the limit
exactly when nobody is counting. The help is optional; the bill is not.

This also applies to the local provider, which costs nothing. One behaviour is
easier to test and to explain than two.

## What it costs

- Redis becomes required for the AI help. ai-service still starts and serves
  saved suggestions without it.
- The window opens with the first use and closes an hour or a day later, so
  somebody can use two allowances back to back around that moment. A sliding
  window would avoid it by keeping a record per request.
- It counts requests, not tokens or money. A monthly budget is still missing.

## Alternatives

- **Counting rows in the suggestions table.** No new piece, but failed calls
  leave no row, and two requests at once could both pass.
- **In memory**, as the login limit does. It resets on every restart and each
  instance would count apart.
