export const USAGE_LIMITER = Symbol('USAGE_LIMITER');

export interface UsageSubject {
  organizationId: string;
  userId: string;
}

/**
 * Decides whether one more answer may be asked for, and counts it.
 *
 * Counting and deciding are one operation on purpose: "Read it all" sends
 * four requests at once, and a separate check would let all four through on
 * the last use.
 */
export interface UsageLimiter {
  /**
   * Throws UsageLimitReachedError when the person or the organization has
   * none left, and UsageLimitUnavailableError when that cannot be known.
   * A refused use is not counted.
   */
  consume(subject: UsageSubject): Promise<void>;
}
