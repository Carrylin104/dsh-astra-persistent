import { describe, expect, it } from 'vitest';
import {
  clampDurationMinutes,
  formatDurationMs,
  formatPresetMinutes,
  parseDurationMinutes,
} from '../../src/shared/duration.ts';

describe('duration utilities', () => {
  it('parses flexible minute and hour strings', () => {
    expect(parseDurationMinutes('30m')).toBe(30);
    expect(parseDurationMinutes('2h')).toBe(120);
    expect(parseDurationMinutes('1h30m')).toBe(90);
    expect(parseDurationMinutes('1.5h')).toBe(90);
    expect(parseDurationMinutes('+45m')).toBe(45);
    expect(parseDurationMinutes('90')).toBe(90);
    expect(parseDurationMinutes('24h')).toBe(1440);
  });

  it('clamps excessive durations and rejects invalid strings', () => {
    expect(parseDurationMinutes('48h', 1440)).toBe(1440);
    expect(parseDurationMinutes('3h', 120)).toBe(120);
    expect(parseDurationMinutes('')).toBeNull();
    expect(parseDurationMinutes('0m')).toBeNull();
    expect(parseDurationMinutes('-10m')).toBeNull();
    expect(parseDurationMinutes('abc')).toBeNull();
  });

  it('clamps numeric values cleanly', () => {
    expect(clampDurationMinutes(0, 1440)).toBe(1);
    expect(clampDurationMinutes(2000, 1440)).toBe(1440);
    expect(clampDurationMinutes(Number.NaN, 1440)).toBe(1);
  });

  it('formats durations and preset labels', () => {
    expect(formatDurationMs(0)).toBe('0s');
    expect(formatDurationMs(45_000)).toBe('45s');
    expect(formatDurationMs(14 * 60_000 + 32_000)).toBe('14m 32s');
    expect(formatDurationMs(14 * 60_000 + 32_000, { showSeconds: false })).toBe('14m');
    expect(formatDurationMs(2 * 3_600_000 + 15 * 60_000)).toBe('2h 15m');
    expect(formatDurationMs(24 * 3_600_000)).toBe('24h');
    expect(formatPresetMinutes(30)).toBe('30m');
    expect(formatPresetMinutes(120)).toBe('2h');
  });
});
