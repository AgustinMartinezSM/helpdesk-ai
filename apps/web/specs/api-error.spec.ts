import { ApiError, apiFetch, describeError } from '../src/lib/api-error';
import { esAR } from '../src/lib/dictionaries/es-AR';

const { common } = esAR;

describe('describeError', () => {
  it.each([
    [0, '', common.offline],
    [429, 'ThrottlerException: Too Many Requests', common.tooManyAttempts],
    [500, 'Internal server error', common.unavailable],
    [502, '', common.unavailable],
    [503, '', common.unavailable],
    [503, 'The provider is busy', 'The provider is busy'],
    [422, 'That team cannot take it', 'That team cannot take it'],
    [400, '', 'fallback'],
  ])('explains a %s (%s)', (status, message, expected) => {
    expect(describeError(esAR, new ApiError(message, status), 'fallback')).toBe(
      expected,
    );
  });

  it('uses the fallback for something that is not an error', () => {
    expect(describeError(esAR, undefined, 'fallback')).toBe('fallback');
  });
});

describe('apiFetch', () => {
  it('turns a request that never got an answer into an ApiError', async () => {
    const original = global.fetch;
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed'));
    await expect(apiFetch('/anything')).rejects.toMatchObject({ status: 0 });
    global.fetch = original;
  });
});
