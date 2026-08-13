import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from '@nestjs/common';

/**
 * The one ValidationPipe every service registers, and the reason it is shared.
 *
 * SEPARATE ENTRY POINT ON PURPOSE. This module imports `@nestjs/common`, and
 * `libs/messaging` imports the root of this library while being deliberately
 * framework-agnostic. Putting this behind `@helpdesk-ai/configuration/http`
 * keeps the root free of NestJS — the same move `libs/security/permissions`
 * made when exporting a guard from the root would have dragged NestJS into the
 * browser bundle.
 *
 * WHY IT EXISTS AT ALL (Sprint 10.9). 219 of the 221 `class-validator`
 * decorators in this repository rely on the library's hard-coded English
 * defaults — "email must be an email" — and class-validator 0.15.1 has no
 * locale mechanism of any kind. So a 400 was English prose that no localized
 * client could restate, exactly like the domain errors were before they gained
 * codes.
 *
 * The answer is the same one: name the fact, do not translate the sentence.
 * The body becomes
 *
 *   { statusCode, error, code: 'validation.failed', fields, message }
 *
 * where `fields` lists the property that failed and the constraint names
 * class-validator matched (`isEmail`, `minLength`, …). Those names are the
 * library's vocabulary, not prose: a client maps them, and falls back to the
 * English `message` for a constraint it has not mapped.
 *
 * `message` KEEPS its array-of-strings shape. Six browser clients and several
 * specs read it, it is what a developer sees in a log, and it is the fallback
 * — changing it would be a breaking change bought for nothing.
 */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors: ValidationError[]) =>
      new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        code: 'validation.failed',
        fields: describe(errors),
        message: flatten(errors),
      }),
  });
}

interface FieldFailure {
  /** Dotted path, so a nested DTO says `place.branchId` rather than `branchId`. */
  readonly field: string;
  /** class-validator's constraint names, e.g. `isEmail`, `minLength`. */
  readonly constraints: string[];
}

function describe(errors: ValidationError[], prefix = ''): FieldFailure[] {
  return errors.flatMap((error) => {
    const field = prefix ? `${prefix}.${error.property}` : error.property;
    const own = error.constraints
      ? [{ field, constraints: Object.keys(error.constraints) }]
      : [];
    return [...own, ...describe(error.children ?? [], field)];
  });
}

/** The English sentences, in the shape callers already expect. */
function flatten(errors: ValidationError[]): string[] {
  return errors.flatMap((error) => [
    ...Object.values(error.constraints ?? {}),
    ...flatten(error.children ?? []),
  ]);
}
