/**
 * Duration parsing and human-readable formatting helpers for Persistent Mode.
 */

export const DURATION_PRESETS_MINUTES = [30, 60, 120, 360, 720, 1440] as const;

export const MIN_DURATION_MINUTES = 1;
export const ABSOLUTE_MAX_DURATION_MINUTES = 1440; // 24 hours, matching GPT-6.3 Astra ceiling

/**
 * Parse a human duration token into whole minutes.
 * Accepts: "30m", "2h", "1h30m", "1.5h", "+30m", "90", "90min", "24hr".
 * Returns null if the token cannot be parsed or is <= 0.
 */
export function parseDurationMinutes(
  raw: string,
  maxMinutes: number = ABSOLUTE_MAX_DURATION_MINUTES,
): number | null {
  const trimmed = raw.trim().toLowerCase().replace(/^\+/, '');
  if (!trimmed) return null;

  // Pure number => interpret as minutes
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num <= 0) return null;
    return clampDurationMinutes(Math.round(num), maxMinutes);
  }

  // Compound hours + optional minutes: e.g. "1h30m", "2h 15m", "1.5h"
  const compound = /^(?:(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours))(?:\s*(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes))?$/.exec(trimmed);
  if (compound) {
    const hours = Number(compound[1]);
    const mins = compound[2] !== undefined ? Number(compound[2]) : 0;
    const total = hours * 60 + mins;
    if (!Number.isFinite(total) || total <= 0) return null;
    return clampDurationMinutes(Math.round(total), maxMinutes);
  }

  // Minutes only: e.g. "45m", "90min"
  const minutesOnly = /^(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)$/.exec(trimmed);
  if (minutesOnly) {
    const mins = Number(minutesOnly[1]);
    if (!Number.isFinite(mins) || mins <= 0) return null;
    return clampDurationMinutes(Math.round(mins), maxMinutes);
  }

  return null;
}

export function clampDurationMinutes(
  minutes: number,
  maxMinutes: number = ABSOLUTE_MAX_DURATION_MINUTES,
): number {
  const cap = Math.max(MIN_DURATION_MINUTES, Math.min(maxMinutes, ABSOLUTE_MAX_DURATION_MINUTES));
  if (!Number.isFinite(minutes)) return MIN_DURATION_MINUTES;
  return Math.max(MIN_DURATION_MINUTES, Math.min(Math.round(minutes), cap));
}

export interface FormatDurationOptions {
  /** Include seconds when under 1 hour (default: true). */
  readonly showSeconds?: boolean;
  /** Compact representation without spaces (default: false). */
  readonly compact?: boolean;
}

/**
 * Format milliseconds into a concise countdown/elapsed label (e.g. "2h 15m", "14m 32s", "45s").
 */
export function formatDurationMs(ms: number, options: FormatDurationOptions = {}): string {
  const showSeconds = options.showSeconds ?? true;
  const sep = options.compact ? '' : ' ';
  const safeMs = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(safeMs / 1000);

  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours}h${sep}${minutes}m` : `${hours}h`;
  }

  if (showSeconds && seconds > 0) {
    return `${minutes}m${sep}${seconds}s`;
  }
  return `${minutes}m`;
}

/**
 * Format preset minutes into a clean pill label ("30m", "1h", "24h").
 */
export function formatPresetMinutes(minutes: number): string {
  if (minutes >= 60 && minutes % 60 === 0) {
    return `${minutes / 60}h`;
  }
  return `${minutes}m`;
}
