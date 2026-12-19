/**
 * Error & turn-end classifier + exponential backoff calculator.
 * Distinguishes recoverable transient issues, max-tokens truncations,
 * context overflows, permanent auth/quota failures, and user aborts.
 */

import type { ErrorCategory } from '../shared/types.ts';

export interface ClassifiedTurnEnd {
  readonly category: ErrorCategory | 'completed' | 'other';
  readonly recoverable: boolean;
  readonly retryAfterMs?: number;
  readonly summary: string;
}

interface TurnEndLike {
  readonly kind?: string;
  readonly reason?: { readonly kind?: string; readonly reason?: string };
  readonly error?: {
    readonly message?: string;
    readonly code?: string;
    readonly status?: number;
    readonly retryAfterMs?: number;
    readonly retryAfter?: number | string;
    readonly retryable?: boolean;
  };
}

/**
 * Parse Retry-After seconds or HTTP-date into milliseconds.
 */
export function parseRetryAfterMs(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    // Assume values >= 1000 are already ms if coming from retryAfterMs, caller passes seconds for header
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric) && numeric > 0) {
      return Math.round(numeric * 1000);
    }
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) {
      const delta = parsedDate - Date.now();
      if (delta > 0) return delta;
    }
  }
  return undefined;
}

function extractRetryAfterFromText(message: string): number | undefined {
  const secMatch = /retry[\s-]*after[:\s]+(\d+(?:\.\d+)?)\s*(s|sec|secs|seconds|ms)?/i.exec(message);
  if (secMatch) {
    const raw = Number(secMatch[1]);
    const unit = (secMatch[2] ?? 's').toLowerCase();
    if (Number.isFinite(raw) && raw > 0) {
      return unit === 'ms' ? Math.round(raw) : Math.round(raw * 1000);
    }
  }
  return undefined;
}

export function classifyErrorObject(error: unknown): ClassifiedTurnEnd {
  const errObj = (typeof error === 'object' && error !== null ? error : {}) as Record<string, unknown>;
  const message = typeof errObj.message === 'string'
    ? errObj.message
    : typeof error === 'string'
      ? error
      : String(error ?? 'Unknown error');
  const code = typeof errObj.code === 'string' ? errObj.code : '';
  const status = typeof errObj.status === 'number'
    ? errObj.status
    : typeof errObj.statusCode === 'number'
      ? errObj.statusCode
      : undefined;

  const combined = `${code} ${message}`.toLowerCase();

  if (
    errObj.name === 'AbortError'
    || combined.includes('aborted by user')
    || combined.includes('user_cancelled')
  ) {
    return { category: 'user_abort', recoverable: false, summary: 'Cancelled by user' };
  }

  // Context window overflow
  if (
    combined.includes('context_length_exceeded')
    || combined.includes('maximum context length')
    || combined.includes('prompt is too long')
    || combined.includes('context window')
    || combined.includes('too many tokens')
  ) {
    return {
      category: 'context_overflow',
      recoverable: true,
      summary: `Context length exceeded: ${message}`,
    };
  }

  // Permanent auth / billing / invalid config errors — trip breaker immediately
  if (
    status === 401
    || status === 402
    || status === 403
    || status === 404
    || combined.includes('invalid_api_key')
    || combined.includes('invalid api key')
    || combined.includes('unauthorized')
    || combined.includes('authentication failed')
    || combined.includes('insufficient_quota')
    || combined.includes('insufficient balance')
    || combined.includes('billing')
    || combined.includes('payment required')
    || combined.includes('account balance')
    || combined.includes('model_not_found')
    || combined.includes('model not found')
  ) {
    return {
      category: 'permanent',
      recoverable: false,
      summary: `Permanent provider error (${status ?? (code || 'fatal')}): ${message}`,
    };
  }

  // Rate limits (429)
  if (
    status === 429
    || combined.includes('rate_limit')
    || combined.includes('rate limit')
    || combined.includes('too many requests')
    || combined.includes('429')
  ) {
    const retryAfterMs =
      (typeof errObj.providerRetryAfterMs === 'number' && errObj.providerRetryAfterMs > 0
        ? errObj.providerRetryAfterMs
        : undefined)
      ?? (typeof errObj.retryAfterMs === 'number' && errObj.retryAfterMs > 0 ? errObj.retryAfterMs : undefined)
      ?? parseRetryAfterMs(errObj.retryAfter)
      ?? extractRetryAfterFromText(message);
    return {
      category: 'rate_limit',
      recoverable: true,
      retryAfterMs,
      summary: `Rate limited (429): ${message}`,
    };
  }

  // Transient network / upstream 5xx / overload / timeout
  if (
    (status !== undefined && status >= 500 && status <= 599)
    || errObj.retryable === true
    || combined.includes('timeout')
    || combined.includes('timed out')
    || combined.includes('etimedout')
    || combined.includes('econnreset')
    || combined.includes('econnrefused')
    || combined.includes('enotfound')
    || combined.includes('socket hang up')
    || combined.includes('fetch failed')
    || combined.includes('network error')
    || combined.includes('overloaded')
    || combined.includes('service unavailable')
    || combined.includes('bad gateway')
    || combined.includes('gateway timeout')
    || combined.includes('internal server error')
    || combined.includes('stream closed')
  ) {
    return {
      category: 'transient',
      recoverable: true,
      summary: `Transient failure (${status ?? (code || 'network')}): ${message}`,
    };
  }

  // Conservative fallback: unknown 400 is permanent; otherwise treat unknown runtime error as transient up to retry limit
  if (status === 400) {
    return {
      category: 'permanent',
      recoverable: false,
      summary: `Bad request (400): ${message}`,
    };
  }

  return {
    category: 'transient',
    recoverable: true,
    summary: message,
  };
}

export function classifyTurnEndReason(reason: unknown): ClassifiedTurnEnd {
  const r = (typeof reason === 'object' && reason !== null ? reason : {}) as TurnEndLike;
  switch (r.kind) {
    case 'completed':
      return { category: 'completed', recoverable: false, summary: 'Turn completed' };
    case 'max-tokens':
      return {
        category: 'truncation',
        recoverable: true,
        summary: 'Output truncated by max-tokens ceiling',
      };
    case 'aborted': {
      const cancelKind = r.reason?.kind;
      if (cancelKind === 'disposed') {
        return { category: 'disposed', recoverable: false, summary: 'Agent disposed' };
      }
      return {
        category: 'user_abort',
        recoverable: false,
        summary: `Turn aborted (${cancelKind ?? 'user'})`,
      };
    }
    case 'error':
      return classifyErrorObject(r.error);
    case 'interrupted':
      return {
        category: 'transient',
        recoverable: true,
        summary: 'Turn interrupted unexpectedly',
      };
    default:
      return {
        category: 'other',
        recoverable: false,
        summary: `Turn ended (${String(r.kind ?? 'unknown')})`,
      };
  }
}

export function computeBackoffDelayMs(options: {
  readonly attempt: number;
  readonly baseDelayMs: number;
  readonly maxDelayMs: number;
  readonly retryAfterMs?: number;
  /** Deterministic random provider for tests (default Math.random). */
  readonly random?: () => number;
}): number {
  const attempt = Math.max(1, options.attempt);
  const exp = Math.min(options.maxDelayMs, options.baseDelayMs * Math.pow(2, attempt - 1));
  const rand = options.random ?? Math.random;
  // +/- 15% jitter around exponential backoff
  const jittered = Math.round(exp * (0.85 + rand() * 0.3));
  const bounded = Math.min(options.maxDelayMs, Math.max(500, jittered));
  if (options.retryAfterMs !== undefined && options.retryAfterMs > 0) {
    return Math.min(options.maxDelayMs, Math.max(bounded, options.retryAfterMs));
  }
  return bounded;
}
