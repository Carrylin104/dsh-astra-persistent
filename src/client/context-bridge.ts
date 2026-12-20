/**
 * Client-side reactive bridge for DSH session token & context projections:
 * - `contextPressure` (projectedTokens, pressureTokens, contextWindow)
 * - `contextBreakdown` (systemTokens, toolsTokens, messageTokens)
 * - `tokenUsage` (uncachedInputTokens, outputTokens, cacheReadTokens, cacheWriteTokens)
 *
 * Uses structural caching so React 19 `useSyncExternalStore` stays referentially
 * stable and never triggers unnecessary re-renders.
 */

export type ContextHealthLevel = 'idle' | 'healthy' | 'moderate' | 'high' | 'critical';

export interface ContextBreakdownStats {
  readonly systemTokens: number;
  readonly toolsTokens: number;
  readonly messageTokens: number;
  readonly totalTokens: number;
  /** Width percentages relative to the full context window (sum === occupancy percent). */
  readonly systemWidthPct: number;
  readonly toolsWidthPct: number;
  readonly messageWidthPct: number;
}

export interface CumulativeUsageStats {
  readonly uncachedInputTokens: number;
  readonly outputTokens: number;
  readonly cacheReadTokens: number;
  readonly cacheWriteTokens: number;
  readonly totalInputTokens: number;
  readonly totalTokens: number;
  /** Percentage of total input served from KV cache (0..100, 1 decimal), or null when no input yet. */
  readonly cacheHitRate: number | null;
}

export interface SessionContextSnapshot {
  readonly available: boolean;
  readonly hasOccupancy: boolean;
  readonly percent: number;
  readonly usedTokens: number | null;
  readonly contextWindow: number | null;
  readonly remainingTokens: number | null;
  readonly pressureTokens: number | null;
  readonly projectedTokens: number | null;
  readonly health: ContextHealthLevel;
  readonly breakdown: ContextBreakdownStats | null;
  readonly usage: CumulativeUsageStats | null;
}

export interface SessionContextBridge {
  getSnapshot(): SessionContextSnapshot;
  subscribe(listener: () => void): () => void;
}

export interface ProjectionFaceLike<T = unknown> {
  getSnapshot(): T | undefined;
  subscribe(listener: () => void): () => void;
}

export interface SessionProjectionsLike {
  faceOf?(key: string): ProjectionFaceLike | undefined;
}

interface RawPressure {
  pressureTokens?: number;
  projectedTokens?: number;
  contextWindow?: number;
}

interface RawBreakdown {
  systemTokens?: number;
  toolsTokens?: number;
  messageTokens?: number;
}

interface RawUsage {
  uncachedInputTokens?: number;
  outputTokens?: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
}

export const EMPTY_CONTEXT_SNAPSHOT: SessionContextSnapshot = {
  available: false,
  hasOccupancy: false,
  percent: 0,
  usedTokens: null,
  contextWindow: null,
  remainingTokens: null,
  pressureTokens: null,
  projectedTokens: null,
  health: 'idle',
  breakdown: null,
  usage: null,
};

export function formatCompactTokens(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  if (value < 1_000) return String(Math.round(value));
  if (value < 1_000_000) {
    const k = value / 1_000;
    return k >= 100 ? `${Math.round(k)}K` : `${Math.round(k * 10) / 10}K`;
  }
  const m = value / 1_000_000;
  return m >= 100 ? `${Math.round(m)}M` : `${Math.round(m * 100) / 100}M`;
}

export function classifyContextHealth(percent: number, hasOccupancy: boolean): ContextHealthLevel {
  if (!hasOccupancy) return 'idle';
  if (percent >= 90) return 'critical';
  if (percent >= 75) return 'high';
  if (percent >= 50) return 'moderate';
  return 'healthy';
}

function safeNumber(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;
}

export function createSessionContextBridge(
  projections: SessionProjectionsLike | null | undefined,
): SessionContextBridge {
  if (!projections || typeof projections.faceOf !== 'function') {
    return {
      getSnapshot: () => EMPTY_CONTEXT_SNAPSHOT,
      subscribe: () => () => {},
    };
  }

  let pressureFace: ProjectionFaceLike<RawPressure> | undefined;
  let breakdownFace: ProjectionFaceLike<RawBreakdown> | undefined;
  let usageFace: ProjectionFaceLike<RawUsage> | undefined;
  try {
    pressureFace = projections.faceOf('contextPressure') as ProjectionFaceLike<RawPressure> | undefined;
    breakdownFace = projections.faceOf('contextBreakdown') as ProjectionFaceLike<RawBreakdown> | undefined;
    usageFace = projections.faceOf('tokenUsage') as ProjectionFaceLike<RawUsage> | undefined;
  } catch {
    /* ignore missing projections on older hosts */
  }

  let cachedRefs: [unknown, unknown, unknown] = [null, null, null];
  let cachedKey = '';
  let cachedSnap: SessionContextSnapshot = {
    ...EMPTY_CONTEXT_SNAPSHOT,
    available: true,
  };

  const getSnapshot = (): SessionContextSnapshot => {
    const rawPressure = pressureFace?.getSnapshot();
    const rawBreakdown = breakdownFace?.getSnapshot();
    const rawUsage = usageFace?.getSnapshot();

    if (
      rawPressure === cachedRefs[0]
      && rawBreakdown === cachedRefs[1]
      && rawUsage === cachedRefs[2]
      && cachedKey !== ''
    ) {
      return cachedSnap;
    }

    const pressureTokens = safeNumber(rawPressure?.pressureTokens);
    const projectedTokens = safeNumber(rawPressure?.projectedTokens);
    const contextWindow = safeNumber(rawPressure?.contextWindow);
    const usedTokens = projectedTokens ?? pressureTokens;

    const hasOccupancy = usedTokens !== null && contextWindow !== null && contextWindow > 0;
    const percent = hasOccupancy
      ? Math.min(100, Math.round((usedTokens / contextWindow) * 100))
      : 0;
    const remainingTokens = hasOccupancy
      ? Math.max(0, contextWindow - usedTokens)
      : null;

    let breakdown: ContextBreakdownStats | null = null;
    if (rawBreakdown && typeof rawBreakdown === 'object') {
      const systemTokens = safeNumber(rawBreakdown.systemTokens) ?? 0;
      const toolsTokens = safeNumber(rawBreakdown.toolsTokens) ?? 0;
      const messageTokens = safeNumber(rawBreakdown.messageTokens) ?? 0;
      const totalTokens = systemTokens + toolsTokens + messageTokens;
      if (totalTokens > 0) {
        const scale = hasOccupancy ? percent : 0;
        breakdown = {
          systemTokens,
          toolsTokens,
          messageTokens,
          totalTokens,
          systemWidthPct: scale * (systemTokens / totalTokens),
          toolsWidthPct: scale * (toolsTokens / totalTokens),
          messageWidthPct: scale * (messageTokens / totalTokens),
        };
      }
    }

    let usage: CumulativeUsageStats | null = null;
    if (rawUsage && typeof rawUsage === 'object') {
      const uncachedInputTokens = safeNumber(rawUsage.uncachedInputTokens) ?? 0;
      const outputTokens = safeNumber(rawUsage.outputTokens) ?? 0;
      const cacheReadTokens = safeNumber(rawUsage.cacheReadTokens) ?? 0;
      const cacheWriteTokens = safeNumber(rawUsage.cacheWriteTokens) ?? 0;
      const totalInputTokens = uncachedInputTokens + cacheReadTokens + cacheWriteTokens;
      const totalTokens = totalInputTokens + outputTokens;
      if (totalTokens > 0) {
        usage = {
          uncachedInputTokens,
          outputTokens,
          cacheReadTokens,
          cacheWriteTokens,
          totalInputTokens,
          totalTokens,
          cacheHitRate: totalInputTokens > 0
            ? Math.round((cacheReadTokens / totalInputTokens) * 1000) / 10
            : null,
        };
      }
    }

    const nextSnap: SessionContextSnapshot = {
      available: true,
      hasOccupancy,
      percent,
      usedTokens,
      contextWindow,
      remainingTokens,
      pressureTokens,
      projectedTokens,
      health: classifyContextHealth(percent, hasOccupancy),
      breakdown,
      usage,
    };

    const nextKey = JSON.stringify(nextSnap);
    cachedRefs = [rawPressure, rawBreakdown, rawUsage];
    if (nextKey === cachedKey) {
      return cachedSnap;
    }

    cachedKey = nextKey;
    cachedSnap = nextSnap;
    return cachedSnap;
  };

  return {
    getSnapshot,
    subscribe: (listener) => {
      const unsubs: Array<() => void> = [];
      if (pressureFace?.subscribe) unsubs.push(pressureFace.subscribe(listener));
      if (breakdownFace?.subscribe) unsubs.push(breakdownFace.subscribe(listener));
      if (usageFace?.subscribe) unsubs.push(usageFace.subscribe(listener));
      return () => {
        for (const fn of unsubs) {
          try { fn(); } catch { /* ignore */ }
        }
      };
    },
  };
}
