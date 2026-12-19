import { describe, expect, it } from 'vitest';
import {
  classifyErrorObject,
  classifyTurnEndReason,
  computeBackoffDelayMs,
} from '../../src/server/error-classifier.ts';

describe('error-classifier', () => {
  it('classifies standard DSH TurnEndReason variants', () => {
    expect(classifyTurnEndReason({ kind: 'completed' }).category).toBe('completed');
    expect(classifyTurnEndReason({ kind: 'max-tokens' })).toMatchObject({
      category: 'truncation',
      recoverable: true,
    });
    expect(classifyTurnEndReason({ kind: 'aborted', reason: { kind: 'user' } })).toMatchObject({
      category: 'user_abort',
      recoverable: false,
    });
    expect(classifyTurnEndReason({ kind: 'aborted', reason: { kind: 'disposed' } })).toMatchObject({
      category: 'disposed',
      recoverable: false,
    });
  });

  it('classifies 429 rate limits and honors providerRetryAfterMs and Retry-After text', () => {
    const withProviderMs = classifyTurnEndReason({
      kind: 'error',
      error: { code: 'RATE_LIMIT', status: 429, message: 'Too many requests', providerRetryAfterMs: 18_000 },
    });
    expect(withProviderMs).toMatchObject({
      category: 'rate_limit',
      recoverable: true,
      retryAfterMs: 18_000,
    });

    const withTextHeader = classifyErrorObject({
      status: 429,
      message: 'Rate limit exceeded, retry-after: 12s',
    });
    expect(withTextHeader.category).toBe('rate_limit');
    expect(withTextHeader.retryAfterMs).toBe(12_000);
  });

  it('classifies permanent auth/quota/model errors as non-recoverable', () => {
    for (const err of [
      { status: 401, message: 'Invalid API key' },
      { status: 402, message: 'Insufficient balance' },
      { status: 403, message: 'Forbidden' },
      { status: 404, message: 'model_not_found' },
    ]) {
      const result = classifyErrorObject(err);
      expect(result.category).toBe('permanent');
      expect(result.recoverable).toBe(false);
    }
  });

  it('classifies context overflow and transient 5xx/network errors', () => {
    expect(classifyErrorObject({ message: 'maximum context length exceeded' })).toMatchObject({
      category: 'context_overflow',
      recoverable: true,
    });
    expect(classifyErrorObject({ status: 503, message: 'Service unavailable' })).toMatchObject({
      category: 'transient',
      recoverable: true,
    });
    expect(classifyErrorObject({ code: 'ECONNRESET', message: 'socket hang up' })).toMatchObject({
      category: 'transient',
      recoverable: true,
    });
  });

  it('computes bounded exponential backoff respecting retryAfterMs', () => {
    const fixedRand = () => 0.5; // jitter multiplier = 1.0
    expect(computeBackoffDelayMs({
      attempt: 1,
      baseDelayMs: 5000,
      maxDelayMs: 60_000,
      random: fixedRand,
    })).toBe(5000);

    expect(computeBackoffDelayMs({
      attempt: 3,
      baseDelayMs: 5000,
      maxDelayMs: 60_000,
      random: fixedRand,
    })).toBe(20_000);

    expect(computeBackoffDelayMs({
      attempt: 1,
      baseDelayMs: 5000,
      maxDelayMs: 60_000,
      retryAfterMs: 25_000,
      random: fixedRand,
    })).toBe(25_000);

    expect(computeBackoffDelayMs({
      attempt: 10,
      baseDelayMs: 5000,
      maxDelayMs: 60_000,
      retryAfterMs: 99_000,
      random: fixedRand,
    })).toBe(60_000);
  });
});
