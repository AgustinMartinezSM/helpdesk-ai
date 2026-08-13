import type { PermissionKey } from './permissions.js';

/**
 * Platform-wide authorization vocabulary, derived from the verified access
 * token claims. As of the permission migration this is the only Actor: the
 * domain-local copies tickets-service and users-service carried are deleted,
 * so every authorization call site goes through this one shape.
 *
 * This is the final shape of the tenancy migration. `roles` is gone with the
 * token's compatibility claim (phase 8): authorization reads permissions, and
 * the product's role names live in auth-service's user model, not here.
 */
export interface Actor {
  readonly id: string;
  /**
   * Tenant context (ADR 0014). Deliberately still optional at the end of the
   * migration: a token for an account that belongs to no organization yet is
   * a real minted state — registration and membership creation race, and the
   * product preserves that window rather than pretending it away. The refusal
   * lives in requireOrganization at the domain boundary, not in the type.
   */
  readonly organizationId?: string;
  /**
   * Required on purpose — the enforcement payoff of phase 8: an Actor cannot
   * be built without deciding its permissions. An empty set is a decision
   * (an unprivileged caller), not a forgotten field.
   */
  readonly permissions: ReadonlySet<string>;
  /**
   * The branches the active membership covers (the `br` claim). OPTIONAL on
   * purpose, unlike `permissions`: absent denies branch-scoped visibility,
   * which is the safe direction to be wrong in; it has exactly one consumer
   * today (`tickets.read_branch`); and the required-field churn permissions
   * paid for is not yet buying anything here. The moment branch scope is
   * enforced more widely is the moment to revisit.
   */
  readonly branchIds?: ReadonlySet<string>;
  /**
   * The SUPPORT TEAMS the active membership belongs to (the `tm` claim),
   * optional for the same reasons `branchIds` is: absence denies, which is
   * the safe direction, and it has one consumer (`tickets.read_team`).
   *
   * These are teams that RESOLVE tickets, never the requester departments
   * the person may also belong to (ADR 0022). Nothing here derives from
   * department membership.
   */
  readonly teamIds?: ReadonlySet<string>;
}

/**
 * Whether the token granted this permission. An empty set denies everything,
 * which is what an absent `perms` claim becomes at the controller boundary —
 * a token loses capabilities rather than gaining them.
 */
export function hasPermission(
  actor: Actor,
  permission: PermissionKey,
): boolean {
  return actor.permissions.has(permission);
}

/**
 * The caller's token carries no organization, so there is no tenant to act
 * under.
 *
 * Reachable in ordinary use, not just in a fault: it is the state of every
 * account between registering and organizations-service consuming the
 * registration event, which is normally milliseconds but is not guaranteed.
 * auth-service refuses to mint only when it *cannot determine* membership;
 * "this person belongs nowhere" is a real answer and still produces a token.
 */
export class NoOrganizationContextError extends Error {
  /**
   * The one shared failure code, and the only one not owned by a service's
   * own domain (Sprint 10.9). It is `security.` rather than any service's
   * prefix because SIX filters catch this same class by name — a code naming
   * whichever service happened to throw would make one fact look like six.
   */
  readonly code = 'security.no_organization_context';

  constructor() {
    super('Your account is not part of an organization yet');
    this.name = new.target.name;
  }
}

/**
 * The tenant the actor is acting in, or a refusal.
 *
 * The only bridge from the actor's optional organization to a domain's
 * required one — forgetting it is a type error, not a row belonging to
 * nobody.
 */
export function requireOrganization(actor: Actor): string {
  if (!actor.organizationId) {
    throw new NoOrganizationContextError();
  }
  return actor.organizationId;
}
