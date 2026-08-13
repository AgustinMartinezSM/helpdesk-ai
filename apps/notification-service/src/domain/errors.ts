export abstract class NotificationDomainError extends Error {
  /**
   * A STABLE identifier for this failure, emitted beside the English
   * message so a client can say the same thing in its own language
   * (Sprint 10.9). Abstract on purpose: a new error class that forgets one
   * does not compile, which is the only version of this rule that a future
   * sprint cannot quietly skip.
   *
   * The message stays, and stays English. It is what a developer reads in a
   * log and what a client falls back to when it does not know the code.
   */
  abstract readonly code: string;

  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** Covers both "does not exist" and "not yours" — existence never leaks. */
export class NotificationNotFoundError extends NotificationDomainError {
  readonly code = 'notification.notification_not_found';

  constructor() {
    super('notification not found');
  }
}

/**
 * Raised when an event references a ticket this service has no ref for
 * (its ticket.created.v1 was lost or is still in flight). Deliberately
 * OUTSIDE the NotificationDomainError hierarchy: it must not map to an
 * HTTP response — it propagates out of the consumer handler so the
 * message dead-letters and stays replayable, instead of being silently
 * dropped (a swallowed gap here is a permanently lost notification).
 */
export class MissingTicketRefError extends Error {
  readonly code = 'notification.missing_ticket_ref';

  constructor(ticketId: string) {
    super(`no ticket ref for ${ticketId}; dead-lettering for replay`);
    this.name = 'MissingTicketRefError';
  }
}

/**
 * Raised when an event's organization does not match the tenant stored on
 * the ticket ref it references. Outside the NotificationDomainError
 * hierarchy for the same reason as MissingTicketRefError: it must never map
 * to an HTTP response — it propagates out of the consumer handler so the
 * delivery dead-letters. A mismatch means a forged or corrupted event, and
 * silently notifying would deliver one tenant's fact to another tenant's
 * user — the exact failure mode the tenancy migration exists to prevent.
 */
export class TenantMismatchError extends Error {
  readonly code = 'notification.tenant_mismatch';

  constructor(ticketId: string, stored: string, received: string) {
    super(
      `event organization ${received} does not match organization ${stored} ` +
        `stored for ticket ${ticketId}; dead-lettering for inspection`,
    );
    this.name = 'TenantMismatchError';
  }
}
