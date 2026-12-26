import { randomUUID } from 'node:crypto';
import type { Redis } from 'ioredis';
import {
  UsageLimitReachedError,
  UsageLimitUnavailableError,
} from '../../domain/errors';
import { createRedis } from './create-redis';
import { RedisUsageLimiter } from './redis-usage-limiter';

// Runs through the test-integration target, with the compose redis up.
const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
  throw new Error(
    'REDIS_URL is not set. Run via `nx run @helpdesk-ai/ai-service:test-integration` with the compose redis service up.',
  );
}

describe('RedisUsageLimiter (real Redis)', () => {
  let redis: Redis;

  beforeAll(async () => {
    redis = createRedis(redisUrl);
    await new Promise((resolve) => redis.once('ready', resolve));
  });

  afterAll(() => redis.disconnect());

  const limiter = (perPersonPerHour: number, perOrganizationPerDay: number) =>
    new RedisUsageLimiter(redis, { perPersonPerHour, perOrganizationPerDay });

  const failureOf = (attempt: Promise<void>) =>
    attempt.then(
      () => null,
      (error: unknown) => error as UsageLimitReachedError,
    );

  it('lets exactly the limit through when requests arrive together', async () => {
    const usage = limiter(5, 100);
    const subject = { organizationId: randomUUID(), userId: randomUUID() };

    const failures = await Promise.all(
      Array.from({ length: 12 }, () => failureOf(usage.consume(subject))),
    );

    expect(failures.filter((failure) => failure === null)).toHaveLength(5);
    const refused = failures.filter((failure) => failure !== null);
    expect(refused).toHaveLength(7);
    for (const failure of refused) {
      expect(failure).toBeInstanceOf(UsageLimitReachedError);
      expect(failure.code).toBe('ai.usage_limit_person');
      expect(failure.retryAfterSeconds).toBeGreaterThan(3590);
      expect(failure.retryAfterSeconds).toBeLessThanOrEqual(3600);
    }
  });

  it('does not spend the company allowance on refused requests', async () => {
    const usage = limiter(1, 2);
    const organizationId = randomUUID();
    const [ana, beto, caro] = [randomUUID(), randomUUID(), randomUUID()];

    await usage.consume({ organizationId, userId: ana });
    for (let i = 0; i < 5; i += 1) {
      await failureOf(usage.consume({ organizationId, userId: ana }));
    }
    await usage.consume({ organizationId, userId: beto });

    const failure = await failureOf(
      usage.consume({ organizationId, userId: caro }),
    );
    expect(failure?.code).toBe('ai.usage_limit_organization');
    expect(failure?.retryAfterSeconds).toBeGreaterThan(86_000);
  });

  it('counts each company apart, also for the same person', async () => {
    const usage = limiter(1, 1);
    const userId = randomUUID();

    await usage.consume({ organizationId: randomUUID(), userId });
    await usage.consume({ organizationId: randomUUID(), userId });
  });

  it('allows uses again once the window ends', async () => {
    const usage = limiter(1, 100);
    const subject = { organizationId: randomUUID(), userId: randomUUID() };
    await usage.consume(subject);
    expect(await failureOf(usage.consume(subject))).not.toBeNull();

    // Ends the hour now instead of waiting for it.
    await redis.pexpire(
      `ai:usage:person:${subject.organizationId}:${subject.userId}`,
      1,
    );
    await new Promise((resolve) => setTimeout(resolve, 20));

    await usage.consume(subject);
  });

  it('refuses, quickly, when Redis is not there', async () => {
    const warnings: string[] = [];
    const nowhere = createRedis('redis://127.0.0.1:1', {
      warn: (message) => warnings.push(message),
    });
    const usage = new RedisUsageLimiter(nowhere, {
      perPersonPerHour: 5,
      perOrganizationPerDay: 5,
    });
    const startedAt = Date.now();

    const failure = await failureOf(
      usage.consume({ organizationId: randomUUID(), userId: randomUUID() }),
    );
    expect(failure).toBeInstanceOf(UsageLimitUnavailableError);
    expect(Date.now() - startedAt).toBeLessThan(1500);

    // Several reconnections later there is still one warning.
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(warnings).toHaveLength(1);
    usage.onApplicationShutdown();
  });
});
