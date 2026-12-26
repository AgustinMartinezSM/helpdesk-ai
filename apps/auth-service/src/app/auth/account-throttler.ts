import type { ExecutionContext } from '@nestjs/common';
import type { ThrottlerOptions } from '@nestjs/throttler';

interface LoginRequest {
  ip?: string;
  body?: { email?: unknown };
}

/**
 * Five sign-in attempts a minute for one account from one address.
 *
 * Counting by address alone locked out everybody who shared it: one person
 * mistyping a password in a shop stopped the rest of the shop. Counting by
 * email alone would let a stranger lock somebody out on purpose. The pair
 * does neither. The per-IP ceiling on the endpoint still bounds one address
 * trying many accounts.
 */
export const accountThrottler: ThrottlerOptions = {
  name: 'account',
  ttl: 60_000,
  limit: 5,
  skipIf: (context: ExecutionContext) => context.getHandler().name !== 'login',
  getTracker: (request: LoginRequest) => {
    const email =
      typeof request.body?.email === 'string'
        ? request.body.email.trim().toLowerCase()
        : '';
    return `${request.ip ?? 'unknown'}|${email}`;
  },
};
