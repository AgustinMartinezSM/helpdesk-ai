import type { Redis } from 'ioredis';
import type {
  UsageLimiter,
  UsageSubject,
} from '../../application/ports/usage-limiter';
import {
  UsageLimitReachedError,
  UsageLimitUnavailableError,
  type UsageLimitScope,
} from '../../domain/errors';
import { describeExternalError } from '../../domain/redaction';

const HOUR_SECONDS = 60 * 60;
const DAY_SECONDS = 24 * HOUR_SECONDS;

export interface UsageLimits {
  perPersonPerHour: number;
  perOrganizationPerDay: number;
}

/**
 * KEYS[i] is a counter; ARGV holds its limit and its window in seconds.
 *
 * Redis runs a script without interleaving other commands, so concurrent
 * requests cannot both take the last use. Every counter is checked before any
 * is incremented: a person who is refused does not use up their company's
 * allowance. The answer is the counter that takes longest to free up, because
 * a shorter wait would end in a second refusal.
 */
const CONSUME = `
local blocked, wait = 0, 0
for i, key in ipairs(KEYS) do
  if tonumber(redis.call('GET', key) or '0') >= tonumber(ARGV[i * 2 - 1]) then
    local ttl = redis.call('TTL', key)
    if ttl > wait or blocked == 0 then
      blocked, wait = i, ttl
    end
  end
end
if blocked > 0 then
  return { blocked, wait }
end
for i, key in ipairs(KEYS) do
  if redis.call('INCR', key) == 1 then
    redis.call('EXPIRE', key, ARGV[i * 2])
  end
end
return { 0, 0 }
`;

/** In the order the script receives the keys. */
const SCOPES: readonly UsageLimitScope[] = ['person', 'organization'];

/**
 * Counts AI uses in Redis, so every instance of the service shares the count
 * and expired windows clean themselves up. A window opens with its first use.
 */
export class RedisUsageLimiter implements UsageLimiter {
  constructor(
    private readonly redis: Redis,
    private readonly limits: UsageLimits,
  ) {}

  async consume({ organizationId, userId }: UsageSubject): Promise<void> {
    let answer: [number, number];
    try {
      answer = (await this.redis.eval(
        CONSUME,
        2,
        `ai:usage:person:${organizationId}:${userId}`,
        `ai:usage:organization:${organizationId}`,
        this.limits.perPersonPerHour,
        HOUR_SECONDS,
        this.limits.perOrganizationPerDay,
        DAY_SECONDS,
      )) as [number, number];
    } catch (error) {
      throw new UsageLimitUnavailableError(describeExternalError(error));
    }

    const [blocked, waitSeconds] = answer;
    if (blocked > 0) {
      throw new UsageLimitReachedError(
        SCOPES[blocked - 1],
        Math.max(1, waitSeconds),
      );
    }
  }

  /** Nest calls this on the instance when the application stops. */
  onApplicationShutdown(): void {
    this.redis.disconnect();
  }
}
