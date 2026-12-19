/**
 * Stagnation / infinite-loop detector for Persistent Mode.
 * Computes a normalized fingerprint per turn so repeated no-progress turns
 * issue a steering warning first and then safely trip the circuit breaker.
 */

import { createHash } from 'node:crypto';

export interface TurnProgressObservation {
  readonly assistantText: string;
  readonly toolSignatures: readonly string[];
  readonly hadCheckpoint: boolean;
  readonly hadSuccessfulToolMutation: boolean;
}

export interface StagnationAssessment {
  readonly fingerprint: string;
  readonly nextStagnationCount: number;
  readonly shouldWarn: boolean;
  readonly shouldTrip: boolean;
}

/**
 * Normalize assistant output by collapsing whitespace and masking volatile tokens
 * (timestamps, UUIDs, pure hex hashes) so cosmetically different repeated apologies
 * still produce the same fingerprint.
 */
export function normalizeProgressText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/g, '<uuid>')
    .replace(/\d{4}-\d{2}-\d{2}[t ]\d{2}:\d{2}:\d{2}(?:\.\d+)?z?/g, '<ts>')
    .replace(/\b\d+(?:h|m|s|ms|%)\b/g, '<dur>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 600);
}

export function computeTurnFingerprint(observation: Pick<TurnProgressObservation, 'assistantText' | 'toolSignatures'>): string {
  const normalizedText = normalizeProgressText(observation.assistantText);
  const tools = [...observation.toolSignatures].sort().join('|');
  const payload = `${tools}::${normalizedText}`;
  return createHash('sha256').update(payload).digest('hex').slice(0, 16);
}

export function evaluateStagnation(options: {
  readonly previousFingerprint?: string;
  readonly currentCount: number;
  readonly maxStagnantTurns: number;
  readonly observation: TurnProgressObservation;
}): StagnationAssessment {
  const { previousFingerprint, currentCount, maxStagnantTurns, observation } = options;
  const fingerprint = computeTurnFingerprint(observation);

  // Explicit checkpoint or meaningful tool progress resets the stagnation counter.
  if (observation.hadCheckpoint || observation.hadSuccessfulToolMutation) {
    return {
      fingerprint,
      nextStagnationCount: 0,
      shouldWarn: false,
      shouldTrip: false,
    };
  }

  const isEmptyTurn = observation.assistantText.trim().length === 0 && observation.toolSignatures.length === 0;
  const isRepeated = previousFingerprint !== undefined && previousFingerprint === fingerprint;
  const noToolsUsed = observation.toolSignatures.length === 0;

  if (isEmptyTurn || isRepeated) {
    const nextCount = currentCount + 1;
    return {
      fingerprint,
      nextStagnationCount: nextCount,
      shouldWarn: nextCount >= Math.max(1, maxStagnantTurns - 1) && nextCount < maxStagnantTurns,
      shouldTrip: nextCount >= maxStagnantTurns,
    };
  }

  // Distinct narrative text without any tool call does not reset an already-climbing count,
  // but increments slowly only if we already suspected stagnation.
  const nextCount = noToolsUsed && currentCount > 0 ? currentCount + 1 : 0;
  return {
    fingerprint,
    nextStagnationCount: nextCount,
    shouldWarn: nextCount >= Math.max(1, maxStagnantTurns - 1) && nextCount < maxStagnantTurns,
    shouldTrip: nextCount >= maxStagnantTurns,
  };
}
