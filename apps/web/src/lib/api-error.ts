import { DEMO } from './demo/config';
import type { ProductDictionary } from './dictionaries/en-US';

/**
 * A request that did not work out, with enough to explain it.
 *
 * `status` is the HTTP status, or 0 when no answer arrived at all: no
 * connection, or a server that is not there.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * `fetch`, except that a request that never got an answer is an ApiError too.
 * The browser's own words for it ("Failed to fetch") mean nothing to a reader.
 */
export async function apiFetch(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  try {
    if (DEMO) {
      // Loaded on demand so a normal build never downloads the example data.
      const { demoFetch } = await import('./demo/backend');
      return await demoFetch(url, init);
    }
    return await fetch(url, init);
  } catch {
    throw new ApiError('', 0);
  }
}

/** What the server said about a failed request, or '' when it said nothing. */
export async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string | string[] };
    // A validation pipe answers with string[], a domain error with a string.
    return Array.isArray(body.message)
      ? body.message.join(', ')
      : (body.message ?? '');
  } catch {
    return '';
  }
}

/**
 * The sentence to show for a failure.
 *
 * Trouble that has nothing to do with what the person asked for (no
 * connection, too many attempts, a service that is down) is explained here in
 * their language. Anything else is the server's reason, and `fallback` covers
 * the case where it gave none.
 */
export function describeError(
  dictionary: ProductDictionary,
  error: unknown,
  fallback: string,
): string {
  if (!(error instanceof Error)) {
    return fallback;
  }
  if (error instanceof ApiError) {
    if (error.status === 0) return dictionary.common.offline;
    if (error.status === 429) return dictionary.common.tooManyAttempts;
    // A 500 carries the framework's own words, never something to act on.
    if (error.status === 500) return dictionary.common.unavailable;
    if (error.status > 500) {
      return error.message || dictionary.common.unavailable;
    }
  }
  return error.message || fallback;
}
