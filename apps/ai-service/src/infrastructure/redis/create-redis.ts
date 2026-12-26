import { Redis } from 'ioredis';

const TIMEOUT_MS = 1_000;
const MAX_RECONNECT_DELAY_MS = 5_000;

interface RedisLogger {
  warn(message: string): void;
}

/**
 * A client that answers quickly even when Redis does not: commands fail
 * instead of queueing while it reconnects, so a person waits a second at most
 * before reading that the help is unavailable.
 */
export function createRedis(url: string, logger?: RedisLogger): Redis {
  const redis = new Redis(url, {
    connectTimeout: TIMEOUT_MS,
    commandTimeout: TIMEOUT_MS,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 0,
    retryStrategy: (attempt) => Math.min(attempt * 200, MAX_RECONNECT_DELAY_MS),
  });

  // One line per outage, not one per reconnection attempt.
  let down = false;
  redis.on('error', () => {
    if (!down) {
      down = true;
      logger?.warn(
        'Redis is unreachable; AI requests are refused until it returns',
      );
    }
  });
  redis.on('ready', () => {
    down = false;
  });
  return redis;
}
