# HelpDesk AI

**From "it's broken" to "it's done".** A help desk for the internal requests of
a shop with several branches: where it happens, which team has it and how it
ends. The person who asked is the one who confirms it works again.

![The landing page, with three ways into the demo](docs/images/landing.png)

**[Open the demo](https://helpdesk-ai-three.vercel.app)** · nothing to install,
no sign-up, invented data.

_En español: mesa de ayuda para los pedidos internos de un comercio con varias
sucursales. La aplicación está en español y en inglés, y la demo se abre en
[helpdesk-ai-three.vercel.app](https://helpdesk-ai-three.vercel.app/es)._

## Run the demo on your computer

```sh
pnpm install
pnpm demo             # http://localhost:3000
```

The demo needs Node.js 24 and pnpm 11, and nothing else. It is the real
interface answered from the browser with invented data: pick a role (the owner,
support or the till), report something, move it along, and confirm it from the
other side. Nothing leaves your computer, and "Start over" puts the example
back.

![Four phone screens: the list, a request, Helpi's summary and the dark theme](docs/images/phone.png)

In the demo no language model runs: Helpi's answers were written in advance for
the example requests, and the screen says so.

## What it does

- **Requests with a place.** Each one carries its branch and service point, a
  priority, a conversation, internal notes and a full history.
- **Roles that mean something.** The till sees its own requests, support sees
  the work, the owner also sees people, branches and support teams.
- **Today.** One screen with what still needs somebody, what has had no news for
  a day, and who has what. Assigning takes two taps.
- **Repeated requests.** While somebody writes, it points at open requests that
  look the same. Support sees the same hint on each request.
- **Helpi, the AI help.** It sums up a request, suggests a category and a
  priority, and drafts a reply, in the language of whoever asks. A person applies
  the priority or takes the draft with one tap; nothing is sent by itself.
- **More than one company.** Every read and write is limited to the
  organization in the caller's token, and the database rejects a row without
  one.
- **Spanish and English, light and dark, phone and desktop.**

![The request list on a computer](docs/images/requests.png)

## What is worth reading in the code

- **Ten NestJS applications and one Next.js web app** in an Nx monorepo. Each
  service owns its database and publishes domain events through RabbitMQ.
- **Tenant isolation**: the organization comes from the token, never from the
  request, and tests check that one company can't reach another's data
  ([threat model](docs/architecture/tenancy-threat-model.md)).
- **An AI provider behind a port**: a deterministic one for tests and Google
  Gemini for real answers ([decision records](docs/adr)).
- **Sessions** with rotating refresh tokens in an httpOnly cookie, and login
  limits per account.
- **CI** with formatting, lint, types, unit tests, builds, and integration
  suites against real PostgreSQL and RabbitMQ.

## What is missing

- The full platform is not deployed anywhere.
- PostgreSQL row-level security. Today the services filter by organization, so
  a query that forgot to would have nothing behind it.
- Notifications and metrics have an API but no screen.
- Repeated requests are spotted by the words they share, not by meaning.
- Before exposing the AI help publicly it needs usage ceilings and rate limits.
- The product pages other than the landing are only in English.

## How the services talk

`web → web-bff → api-gateway → {auth, tickets, users, ai}`
over HTTP for commands, with domain events on RabbitMQ consumed by
`{audit, notification, analytics, organizations}`. Each service owns its
own PostgreSQL database. Two service-to-service HTTP calls are documented
rather than hidden: `ai-service` reads a ticket from `tickets-service`,
forwarding the caller's own token, because the event contracts carry no
ticket text (ADR 0011); and `auth-service` asks `organizations-service`
for a membership while it mints a token, the one moment when there is no
caller token to forward. Neither call goes through the gateway, and
`organizations-service` is absent from its routing table on purpose — a
browser has no path to it.

## Prerequisites

- Node.js >= 24
- pnpm 11 (pinned via `packageManager`; installed globally with npm — Corepack is not used)
- Docker Desktop (for local PostgreSQL, Redis, RabbitMQ)

Note: containerized PostgreSQL maps to host port **5433** to avoid
clashing with a native PostgreSQL on 5432.

## Quickstart

```sh
pnpm install          # install workspace dependencies
pnpm infra:up         # start PostgreSQL, Redis, RabbitMQ (compose.yaml)
pnpm infra:status     # verify containers are healthy
```

This runs the full platform. If you only want to see it, `pnpm demo` is
enough.

Start the web app and the session path — each service needs its `.env` (copy from its `.env.example`):

```sh
pnpm dev:web          # web           -> http://localhost:3000
pnpm dev:bff          # web-bff       -> http://localhost:3001
pnpm dev:gateway      # api-gateway   -> http://localhost:3002
pnpm dev:auth         # auth-service  -> http://localhost:3003
pnpm nx serve @helpdesk-ai/tickets-service   # -> http://localhost:3004
pnpm nx serve @helpdesk-ai/users-service     # -> http://localhost:3005
pnpm nx serve @helpdesk-ai/organizations-service   # -> http://localhost:3010
```

`JWT_ACCESS_SECRET` has no default on purpose: auth-service refuses to
boot without one, and **since Sprint 10.8 `INTERNAL_SERVICE_TOKEN` behaves
the same way** — a missing service credential is a named boot failure
rather than a service that starts and quietly mints tokens with no tenant.
`organizations-service` therefore has to be running for auth-service to
mint a usable token: with it stopped, login answers **503**, which is the
documented fail-closed behaviour for "I could not ask" rather than a bug.
The claims decide the tenant of every write, the permission set behind
every check, and since Sprint 10.6 which organization somebody is working
in. Swagger UI is available per service at `/docs`
outside production — see
[docs/api/auth-service.md](docs/api/auth-service.md).

Users created before organizations existed have no membership.
`infrastructure/postgres/operations/backfill-bootstrap-memberships.sh` gives
them one in the bootstrap organization: it reads `helpdesk_auth`, writes
`helpdesk_organizations`, is idempotent, and is run by an operator rather
than by a service. It is also the recovery path if a registration event is
lost to a broker outage — unlike every other store here, memberships cannot
be rebuilt from the event log.

Health checks live at `/health` and `/health/ready` on every Nest app.
Readiness never claims checks it does not run.

Optional public-site configuration (all links are hidden when unset, so
the site never ships a dead link):

| Variable                    | Effect                                                     |
| --------------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_DEMO`          | `1` builds the demo instead of the platform's web app      |
| `NEXT_PUBLIC_SITE_URL`      | Canonical site URL for metadata                            |
| `NEXT_PUBLIC_GITHUB_URL`    | Shows GitHub links (repo: `AgustinMartinezSM/helpdesk-ai`) |
| `NEXT_PUBLIC_LINKEDIN_URL`  | Shows the LinkedIn link                                    |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Shows email links and the contact `mailto:` handoff        |

## Repository layout

```
helpdesk-ai/
├── apps/
│   ├── web/                   # Next.js — (public) site + (app) product UI (3000)
│   ├── web-bff/               # NestJS backend-for-frontend (3001)
│   ├── api-gateway/           # NestJS platform entry point (3002)
│   ├── auth-service/          # owns helpdesk_auth (3003)
│   ├── tickets-service/       # owns helpdesk_tickets (3004)
│   ├── users-service/         # owns helpdesk_users (3005)
│   ├── audit-service/         # owns helpdesk_audit (3006)
│   ├── notification-service/  # owns helpdesk_notifications (3007)
│   ├── analytics-service/     # owns helpdesk_analytics (3008)
│   ├── ai-service/            # owns helpdesk_ai (3009)
│   └── organizations-service/ # owns helpdesk_organizations (3010)
├── libs/
│   ├── messaging/             # event contracts, RabbitMQ topology, DLQs
│   ├── security/              # JWT guard, actor, role helpers
│   ├── configuration/         # zod env validation
│   └── observability/         # logging + request correlation
├── docs/
│   ├── architecture/          # platform, frontend, messaging, data ownership
│   ├── adr/                   # architecture decision records
│   ├── api/                   # service API documentation
│   └── progress/              # sprint logs
├── infrastructure/
│   └── postgres/
│       ├── init/              # roles and databases, first volume init only
│       └── operations/        # operator scripts (membership backfill)
├── compose.yaml               # local PostgreSQL, Redis, RabbitMQ
└── .github/workflows/         # CI pipeline
```

## Commands

| Command                                         | Description                         |
| ----------------------------------------------- | ----------------------------------- |
| `pnpm demo`                                     | Serve the demo, no services needed  |
| `pnpm dev:web`                                  | Serve the Next.js app on port 3000  |
| `pnpm dev:bff`                                  | Serve web-bff on port 3001          |
| `pnpm dev:gateway`                              | Serve api-gateway on port 3002      |
| `pnpm dev:auth`                                 | Serve auth-service on port 3003     |
| `pnpm test`                                     | Fast Jest suites (no Docker needed) |
| `pnpm lint`                                     | Lint all projects                   |
| `pnpm typecheck`                                | Type-check all projects             |
| `pnpm build`                                    | Build all projects                  |
| `pnpm format`                                   | Format the codebase with Prettier   |
| `pnpm format:check`                             | Check formatting without writing    |
| `pnpm infra:up` / `infra:down` / `infra:status` | Manage local infrastructure         |

Everything CI checks before the integration suites:

```sh
pnpm nx run-many -t lint,test,build,typecheck
```

Integration tests against real PostgreSQL and RabbitMQ (needs
`pnpm infra:up` first), for example:

```sh
pnpm nx run @helpdesk-ai/tickets-service:test-integration
```

Commits follow Conventional Commits, enforced by commitlint (husky
`commit-msg` hook). A pre-commit hook runs lint-staged (`eslint --fix` +
Prettier on staged files).

## Documentation

- `docs/architecture/` —
  [product vision](docs/architecture/product-vision.md), system context,
  service boundaries, messaging, data ownership, observability, local
  development,
  [frontend design system](docs/architecture/frontend-design-system.md),
  [frontend routes](docs/architecture/frontend-public-routes.md), and the
  tenancy set: [current state](docs/architecture/tenancy-current-state.md),
  [target state](docs/architecture/tenancy-target-state.md),
  [threat model](docs/architecture/tenancy-threat-model.md),
  [migration plan](docs/architecture/tenancy-migration-plan.md)
- `docs/adr/` — architecture decision records (monorepo, BFF vs gateway,
  database ownership, persistence tooling, messaging, deferred outbox,
  public/authenticated split, contact delivery, product status
  representation, AI provider abstraction, AI ticket context access, and the
  nine decisions from the tenancy work and what followed it: tenant
  isolation model, organization and membership ownership, active
  organization context, permission model, branch and operational station
  model, authentication identifiers versus profile attributes, profile data
  ownership, the public surface of organizations-service, client-side
  authorization signals)
- `docs/progress/` — sprint logs
- `CONTRIBUTING.md` — workflow, branching, commit conventions
- `SECURITY.md` — security posture and reporting
