import { describe, expect, it } from 'vitest';
import { computeTurnFingerprint, evaluateStagnation } from '../../src/server/stagnation.ts';

describe('stagnation detector', () => {
  it('produces identical fingerprints when only volatile timestamps or UUIDs differ', () => {
    const a = computeTurnFingerprint({
      assistantText: 'Still checking at 2026-12-20T02:00:00Z id 550e8400-e29b-41d4-a716-446655440000 after 12m',
      toolSignatures: ['read_file:foo.ts'],
    });
    const b = computeTurnFingerprint({
      assistantText: 'Still checking at 2026-12-20T02:05:11Z id 123e4567-e89b-12d3-a456-426614174000 after 17m',
      toolSignatures: ['read_file:foo.ts'],
    });
    expect(a).toBe(b);
  });

  it('warns before tripping on repeated stagnant turns and resets on checkpoint or tool progress', () => {
    const first = evaluateStagnation({
      previousFingerprint: undefined,
      currentCount: 0,
      maxStagnantTurns: 3,
      observation: {
        assistantText: 'I will keep looking into this issue.',
        toolSignatures: [],
        hadCheckpoint: false,
        hadSuccessfulToolMutation: false,
      },
    });
    expect(first.nextStagnationCount).toBe(0);

    const repeat1 = evaluateStagnation({
      previousFingerprint: first.fingerprint,
      currentCount: first.nextStagnationCount,
      maxStagnantTurns: 3,
      observation: {
        assistantText: 'I will keep looking into this issue.',
        toolSignatures: [],
        hadCheckpoint: false,
        hadSuccessfulToolMutation: false,
      },
    });
    expect(repeat1.nextStagnationCount).toBe(1);
    expect(repeat1.shouldWarn).toBe(false);
    expect(repeat1.shouldTrip).toBe(false);

    const repeat2 = evaluateStagnation({
      previousFingerprint: repeat1.fingerprint,
      currentCount: repeat1.nextStagnationCount,
      maxStagnantTurns: 3,
      observation: {
        assistantText: 'I will keep looking into this issue.',
        toolSignatures: [],
        hadCheckpoint: false,
        hadSuccessfulToolMutation: false,
      },
    });
    expect(repeat2.nextStagnationCount).toBe(2);
    expect(repeat2.shouldWarn).toBe(true);
    expect(repeat2.shouldTrip).toBe(false);

    const repeat3 = evaluateStagnation({
      previousFingerprint: repeat2.fingerprint,
      currentCount: repeat2.nextStagnationCount,
      maxStagnantTurns: 3,
      observation: {
        assistantText: 'I will keep looking into this issue.',
        toolSignatures: [],
        hadCheckpoint: false,
        hadSuccessfulToolMutation: false,
      },
    });
    expect(repeat3.nextStagnationCount).toBe(3);
    expect(repeat3.shouldTrip).toBe(true);

    // Checkpoint resets immediately
    const reset = evaluateStagnation({
      previousFingerprint: repeat2.fingerprint,
      currentCount: 2,
      maxStagnantTurns: 3,
      observation: {
        assistantText: 'I will keep looking into this issue.',
        toolSignatures: [],
        hadCheckpoint: true,
        hadSuccessfulToolMutation: false,
      },
    });
    expect(reset.nextStagnationCount).toBe(0);
    expect(reset.shouldTrip).toBe(false);
  });
});
