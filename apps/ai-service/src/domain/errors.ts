import { redactSecrets } from './redaction';

/**
 * Base of every error this service reports.
 *
 * The message is redacted here, in the one constructor all of them call,
 * because of where it ends up: `AiDomainErrorFilter` returns it verbatim in
 * the HTTP body, the logger serializes it, and `stack` embeds it. Sanitizing
 * at each of those exits would mean every new exit has to remember; doing it
 * on the way in means none of them do, and no subclass or future call site
 * can construct an unsanitized one.
 *
 * A `cause` is deliberately never attached. It would carry the raw upstream
 * object straight past this boundary and into the log serializer — the detail
 * worth keeping is already folded into the message by
 * `describeExternalError`.
 */
export abstract class AiDomainError extends Error {
  /**
   * A STABLE identifier for this failure, emitted beside the English
   * message so a client can say the same thing in its own language. Abstract on
   * purpose: a new error class that forgets one does not compile, which is the
   * only version of this rule that a future sprint cannot quietly skip.
   *
   * The message stays, and stays English. It is what a developer reads in a
   * log and what a client falls back to when it does not know the code.
   */
  abstract readonly code: string;

  protected constructor(message: string) {
    super(redactSecrets(message));
    this.name = new.target.name;
  }
}

/**
 * Suggestions are a staff tool: drafts are written for a technician to
 * review, and every generation spends model budget. Requesters are refused
 * here, in the application layer, so the rule holds no matter which
 * transport reaches it.
 */
export class ForbiddenAiActionError extends AiDomainError {
  readonly code = 'ai.forbidden_ai_action';

  constructor() {
    super('AI suggestions are available to staff only');
  }
}

/**
 * The ticket does not exist, or the caller may not see it. One error for
 * both cases on purpose: tickets-service already refuses to confirm a
 * ticket's existence to non-owners (ADR 0011) and this service must not
 * become the side channel that does.
 */
export class TicketNotFoundError extends AiDomainError {
  readonly code = 'ai.ticket_not_found';

  constructor() {
    super('ticket not found');
  }
}

/**
 * tickets-service could not be reached, or refused the forwarded token for
 * a reason other than authorization (5xx, timeout, unreadable body). The
 * request fails: a suggestion built from partial context would be worse
 * than no suggestion.
 */
export class TicketSourceUnavailableError extends AiDomainError {
  readonly code = 'ai.ticket_source_unavailable';

  constructor(detail: string) {
    super(`ticket content is temporarily unavailable (${detail})`);
  }
}

/**
 * The forwarded access token was rejected. Surfaced as 401 so the BFF's
 * existing refresh path handles it, instead of being reported as a server
 * fault.
 */
export class TicketAccessUnauthorizedError extends AiDomainError {
  readonly code = 'ai.ticket_access_unauthorized';

  constructor() {
    super('the access token was rejected while reading the ticket');
  }
}

export type UsageLimitScope = 'person' | 'organization';

/**
 * No uses left for now. Says whose limit it was and how long it lasts,
 * because "try again later" is not something a person can plan around.
 */
export class UsageLimitReachedError extends AiDomainError {
  readonly code: string;

  constructor(
    scope: UsageLimitScope,
    readonly retryAfterSeconds: number,
  ) {
    super(
      `the ${scope} has no AI uses left; retry in ${retryAfterSeconds} seconds`,
    );
    this.code = `ai.usage_limit_${scope}`;
  }
}

/**
 * The uses could not be counted. The request is refused rather than let
 * through: an uncounted request is unlimited spend (ADR 0027).
 */
export class UsageLimitUnavailableError extends AiDomainError {
  readonly code = 'ai.usage_limit_unavailable';

  constructor(detail: string) {
    super(`AI uses cannot be counted right now (${detail})`);
  }
}

/** The provider failed, timed out, or is misconfigured. */
export class ProviderUnavailableError extends AiDomainError {
  readonly code = 'ai.provider_unavailable';

  constructor(provider: string, detail: string) {
    super(`the ${provider} provider could not answer (${detail})`);
  }
}

/**
 * The provider answered, but not with something this domain recognizes
 * (ADR 0010). Nothing is stored. Distinct from ProviderUnavailableError
 * because the fix is different: one is an outage, the other is a model or
 * prompt problem, and conflating them hides both.
 */
export class ProviderOutputError extends AiDomainError {
  readonly code = 'ai.provider_output';

  constructor(provider: string, task: string, detail: string) {
    super(`the ${provider} provider answered ${task} off-schema (${detail})`);
  }
}
