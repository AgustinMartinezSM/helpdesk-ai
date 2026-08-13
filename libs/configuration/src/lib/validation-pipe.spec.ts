import { BadRequestException } from '@nestjs/common';
import type { ValidationError } from '@nestjs/common';
import { createValidationPipe } from './validation-pipe.js';

/**
 * The 400 body, which Sprint 10.9 had to change for the reason the domain
 * errors changed: 219 of the 221 `class-validator` decorators in this
 * repository use the library's hard-coded English, and 0.15.1 offers no locale
 * mechanism at all. A localized client could not restate any of it.
 *
 * These reach the factory's `exceptionFactory` directly rather than through a
 * request, because the shape of the body is the whole subject and a controller
 * test would prove it for one route.
 */
describe('the shared validation pipe', () => {
  function bodyFor(errors: ValidationError[]): Record<string, unknown> {
    const pipe = createValidationPipe() as unknown as {
      exceptionFactory: (e: ValidationError[]) => BadRequestException;
    };
    const thrown = pipe.exceptionFactory(errors);
    expect(thrown).toBeInstanceOf(BadRequestException);
    return thrown.getResponse() as Record<string, unknown>;
  }

  it('names the failure with a code a client can switch on', () => {
    const body = bodyFor([
      { property: 'email', constraints: { isEmail: 'email must be an email' } },
    ]);

    expect(body.code).toBe('validation.failed');
    expect(body.statusCode).toBe(400);
  });

  it('reports the constraint NAMES, which are vocabulary rather than prose', () => {
    const body = bodyFor([
      {
        property: 'password',
        constraints: {
          minLength: 'password must be longer than or equal to 12 characters',
          isString: 'password must be a string',
        },
      },
    ]);

    expect(body.fields).toEqual([
      { field: 'password', constraints: ['minLength', 'isString'] },
    ]);
  });

  it('keeps the English message array, because it is the fallback', () => {
    /**
     * Six browser clients and several specs read `message`, it is what a
     * developer sees in a log, and it is what a client shows for a constraint
     * it has not mapped. Changing its shape would be a breaking change bought
     * for nothing.
     */
    const body = bodyFor([
      { property: 'email', constraints: { isEmail: 'email must be an email' } },
    ]);

    expect(body.message).toEqual(['email must be an email']);
  });

  it('gives a nested field its dotted path, not just its leaf name', () => {
    // `branchId` alone would be ambiguous the moment two DTOs nest one.
    const body = bodyFor([
      {
        property: 'place',
        children: [
          {
            property: 'branchId',
            constraints: { isUuid: 'branchId must be a UUID' },
          },
        ],
      },
    ]);

    expect(body.fields).toEqual([
      { field: 'place.branchId', constraints: ['isUuid'] },
    ]);
    expect(body.message).toEqual(['branchId must be a UUID']);
  });

  it('keeps the three options every service already relied on', () => {
    // whitelist + forbidNonWhitelisted is what makes an unknown property a
    // 400 rather than a silently ignored field, and Sprint 9.13 found a real
    // defect through it. Replacing the pipe must not have relaxed them.
    const pipe = createValidationPipe() as unknown as {
      validatorOptions: { whitelist?: boolean; forbidNonWhitelisted?: boolean };
      isTransformEnabled: boolean;
    };

    expect(pipe.validatorOptions.whitelist).toBe(true);
    expect(pipe.validatorOptions.forbidNonWhitelisted).toBe(true);
    expect(pipe.isTransformEnabled).toBe(true);
  });
});
