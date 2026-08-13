import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as errors from './errors';
import { OrganizationDomainError } from './errors';

/**
 * Every domain error names its failure with a stable code (Sprint 10.9).
 *
 * The compiler already does the heavy lifting — `code` is abstract on the base
 * class, so a new error class that forgets one does not build. What it cannot
 * check is the SHAPE of the value, and the shape is what a client switches on:
 * a code that is misspelled, duplicated, or renamed on a whim is a client that
 * silently falls back to English.
 *
 * The instances are constructed with throwaway arguments on purpose. Nothing
 * here asserts a message; the point is that the code exists and is well-formed
 * whatever the error was raised about.
 */
describe('organizations domain error codes', () => {
  const classes = Object.entries(errors).filter(
    ([, value]) =>
      typeof value === 'function' &&
      value !== OrganizationDomainError &&
      value.prototype instanceof OrganizationDomainError,
  ) as Array<[string, new (...args: never[]) => OrganizationDomainError]>;

  function instantiate(
    Ctor: new (...args: never[]) => OrganizationDomainError,
  ): OrganizationDomainError {
    // Enough positional arguments for the widest constructor; the extras are
    // ignored, and none of them reach an assertion.
    return new Ctor(...(['a', 'b', 'c', 'd'] as unknown as never[]));
  }

  it('finds every concrete error class, so the sweep is not vacuous', () => {
    // If a refactor moved the hierarchy, an empty list would make every test
    // below pass while checking nothing.
    expect(classes.length).toBeGreaterThanOrEqual(29);
  });

  it('gives every error a code namespaced to this service', () => {
    for (const [name, Ctor] of classes) {
      const { code } = instantiate(Ctor);
      expect(`${name}: ${code.startsWith('organizations.')}`).toBe(
        `${name}: true`,
      );
    }
  });

  it('uses lower_snake_case, so a code never depends on how it is written', () => {
    for (const [name, Ctor] of classes) {
      const { code } = instantiate(Ctor);
      expect(`${name}: ${code}`).toMatch(/^\w+: organizations\.[a-z0-9_]+$/);
    }
  });

  it('gives no two errors the same code', () => {
    // Two failures sharing a code is one sentence for two different facts,
    // which is exactly what the prose channel already did badly.
    const codes = classes.map(([, Ctor]) => instantiate(Ctor).code);
    expect(codes.length).toBe(new Set(codes).size);
  });

  it('emits the code from the HTTP filter, not just from the class', () => {
    /**
     * Read from the source rather than by invoking the filter: the defect this
     * guards is a body that stops carrying the field, and a filter spec that
     * builds one response would prove it for that response only.
     */
    const filter = readFileSync(
      join(__dirname, '..', 'app', 'organization-domain-error.filter.ts'),
      'utf8',
    );
    expect(filter).toMatch(/code: exception\.code,/);
    // And the English is still there, because it is the fallback.
    expect(filter).toMatch(/message: exception\.message,/);
  });
});
