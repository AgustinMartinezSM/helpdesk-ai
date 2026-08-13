export abstract class AuditDomainError extends Error {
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

export class ForbiddenAuditActionError extends AuditDomainError {
  readonly code = 'audit.forbidden_audit_action';

  constructor() {
    super('action not allowed for this actor');
  }
}
