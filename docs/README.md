# Documentation

Start with the [README](../README.md) to run the project. These pages explain
how it works and why.

## Five decisions worth reading

| Decision                                                                    | Why                                                                                        | What it costs                                                      |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| [The tenant is a column in every table](adr/0012-tenant-isolation-model.md) | No new database per company, and tests can hold two companies at once                      | The services do the filtering. Row-level security is still pending |
| [One database per service](adr/0003-use-database-per-service-ownership.md)  | No service depends on another's tables                                                     | Copies that arrive by event and have to be reconciled              |
| [Events without an outbox, for now](adr/0006-defer-transactional-outbox.md) | Less machinery while most copies can be rebuilt or correct themselves                      | A broker outage can leave a hole in the audit trail                |
| [The AI provider behind a port](adr/0010-ai-provider-abstraction.md)        | Tests and the local setup run without a key, and a new provider leaves the rules untouched | Every answer is checked against a schema before it is stored       |
| [Permissions, not roles, in the checks](adr/0015-permission-model.md)       | A new role is a new set of permissions, with no change to the code that checks             | Permissions travel in the token, so a change waits for its renewal |

All of them are in [adr/](adr), one file per decision.

## How it works

- [System context](architecture/system-context.md) and
  [service boundaries](architecture/service-boundaries.md)
- [Data ownership](architecture/data-ownership.md),
  [messaging](architecture/messaging.md) and
  [reconciling projections](architecture/projection-reconciliation.md)
- Tenancy: [model](architecture/tenancy-target-state.md) and
  [threat model](architecture/tenancy-threat-model.md)
- [Design](architecture/design.md) and
  [web routes](architecture/frontend-public-routes.md)
- [Observability](architecture/observability.md) and
  [auth API](api/auth-service.md)

## Working on it

- [Local development](architecture/local-development.md)
- [What is missing before a real pilot](architecture/pilot-readiness.md)

## History

[history/](history) keeps the sprint logs and the plans that are already done.
They explain how the project got here and are not kept up to date.
