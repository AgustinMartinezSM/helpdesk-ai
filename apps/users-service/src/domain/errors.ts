export abstract class UserDomainError extends Error {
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

export class ProfileNotFoundError extends UserDomainError {
  readonly code = 'users.profile_not_found';

  constructor() {
    super('profile not found');
  }
}

export class ForbiddenProfileActionError extends UserDomainError {
  readonly code = 'users.forbidden_profile_action';

  constructor() {
    super('action not allowed for this actor');
  }
}

// ---------------------------------------------------------------------------
// Organization-defined field errors (Sprint 9.6).
// ---------------------------------------------------------------------------

/**
 * One generic message on purpose: a field that belongs to another
 * organization, one that was archived and one that never existed all answer
 * alike, because confirming existence is the leak.
 */
export class FieldNotFoundError extends UserDomainError {
  readonly code = 'users.field_not_found';

  constructor() {
    super('field not found');
  }
}

export class DuplicateFieldKeyError extends UserDomainError {
  readonly code = 'users.duplicate_field_key';

  constructor(key: string) {
    super(`this organization already has a field with key "${key}"`);
  }
}

/**
 * Raised when an update names a different key or type for an existing field.
 * The key is the stable reference values and events carry; the type defines
 * what the stored value strings MEAN — changing either would orphan every
 * value written under the old semantics, so both are immutable and the
 * answer is a conflict, not a validation error.
 */
export class ImmutableFieldKeyError extends UserDomainError {
  readonly code = 'users.immutable_field_key';

  constructor(attribute: 'key' | 'type') {
    super(`a field's ${attribute} cannot change after creation`);
  }
}

/**
 * A definition that does not fit the model: bad key format, unknown type, or
 * a validation object outside its type's closed schema. 400-shaped — the
 * request itself is malformed, unlike the 409 conflicts above.
 */
export class InvalidFieldDefinitionError extends UserDomainError {
  readonly code = 'users.invalid_field_definition';

  constructor(reason: string) {
    super(`invalid field definition: ${reason}`);
  }
}

/** A value that fails the definition's declarative validation (422). */
export class InvalidFieldValueError extends UserDomainError {
  readonly code = 'users.invalid_field_value';

  constructor(key: string, reason: string) {
    super(`invalid value for field "${key}": ${reason}`);
  }
}

/** Clearing a required field is refused at write time (D5) — 422. */
export class RequiredFieldValueError extends UserDomainError {
  readonly code = 'users.required_field_value';

  constructor(key: string) {
    super(`field "${key}" is required and cannot be cleared`);
  }
}
