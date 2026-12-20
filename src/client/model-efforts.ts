/**
 * Universal mainstream model & reasoning-effort adapter for DSH's client
 * `modelDirectories` service.
 *
 * Works across all models configured in DSH (OpenAI GPT-6.3/6.2/6.1/6/5.x,
 * Claude 5.5/5/4.x, DeepSeek V4.1/V4/R1, Gemini 4/3.x, Qwen 4/3.x, Kimi K3/K2,
 * GLM 5.x, xAI Grok 4.x, MiniMax M4/M3, StepFun, Ant Ling/Ring, Doubao, Hunyuan,
 * Mistral, local OpenAI-compatible servers, etc.).
 *
 * Gracefully degrades to budget-stop mode when `modelDirectories` is unavailable
 * or the active model exposes no reasoning-effort tiers.
 */

import { modelRule } from '../auto-reasoning/model-rules.js';
import { levelsFromEfforts } from '../auto-reasoning/policy.js';
import type { PersistentLocale } from '../shared/i18n.ts';

export interface ModelEffortOption {
  readonly id: string;
  readonly label: string;
}

export interface ModelCatalogChoice {
  readonly providerId: string;
  readonly providerName: string;
  readonly modelId: string;
  readonly modelName: string;
  readonly description?: string;
  readonly efforts: readonly ModelEffortOption[];
  readonly defaultEffort?: string;
  /** Whether DSH's live catalog exposed reasoning metadata for this model. */
  readonly hasLiveReasoning?: boolean;
}

export interface SessionModelSnapshot {
  readonly available: boolean;
  readonly loading: boolean;
  readonly status: string;
  readonly error: string | null;
  readonly current: {
    readonly provider: string;
    readonly model: string;
    readonly reasoningEffort?: string;
  } | null;
  readonly retainedEffort?: string;
  readonly activeChoice: ModelCatalogChoice | null;
  readonly choices: readonly ModelCatalogChoice[];
}

export interface SessionModelBridge {
  getSnapshot(): SessionModelSnapshot;
  subscribe(listener: () => void): () => void;
  load(): void;
  select(selection: { provider: string; model: string; reasoningEffort?: string }): Promise<boolean>;
}

export const ULTRA_STOP_ID = '__ultra__';

const EFFORT_ORDER: readonly string[] = ['off', 'none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];

/**
 * Resolve the underlying wire `reasoningEffort` used when Codex-style Ultra Mode
 * is selected: prefers `xhigh` (matching Codex Ultra = xhigh + aggressive
 * subagents), falling back to `max`, then `high`, then the highest non-off tier.
 */
export function resolveUltraEffortId(
  efforts: readonly ModelEffortOption[],
  preferredEffort?: string,
): string | undefined {
  if (efforts.length === 0) return undefined;
  const byLower = new Map(efforts.map(e => [e.id.trim().toLowerCase(), e.id]));
  if (preferredEffort && preferredEffort.trim().toLowerCase() !== 'auto') {
    const exact = byLower.get(preferredEffort.trim().toLowerCase());
    if (exact) return exact;
  }
  if (byLower.has('xhigh')) return byLower.get('xhigh');
  if (byLower.has('max')) return byLower.get('max');
  if (byLower.has('high')) return byLower.get('high');
  for (let i = efforts.length - 1; i >= 0; i--) {
    const id = efforts[i]!.id;
    const lower = id.trim().toLowerCase();
    if (lower !== 'off' && lower !== 'none') return id;
  }
  return efforts[efforts.length - 1]?.id;
}

/**
 * Fallback effort profiles for mainstream model families when DSH's catalog
 * entry omits explicit `reasoning.efforts` metadata (for example on older DSH
 * hosts or minimal custom relay configs). Live DSH catalog tiers always win.
 */
interface MainstreamFamilyProfile {
  readonly pattern: RegExp;
  readonly displayName?: string;
  readonly efforts: readonly string[];
  readonly defaultEffort: string;
}

const MAINSTREAM_FALLBACK_PROFILES: readonly MainstreamFamilyProfile[] = [
  // OpenAI GPT-6.3 / 6.2 / 6.1 / 6 / 5.x / o-series
  { pattern: /\bgpt-6\.3\b/i, efforts: ['low', 'medium', 'high', 'xhigh', 'max'], defaultEffort: 'medium' },
  { pattern: /\bgpt-6\.[12]\b|\bgpt-6-(?:astra|sol|luna)\b/i, efforts: ['off', 'low', 'medium', 'high', 'xhigh', 'max'], defaultEffort: 'medium' },
  { pattern: /\bgpt-5\.[456]\b|\bo[34](?:-|$)/i, efforts: ['low', 'medium', 'high', 'xhigh'], defaultEffort: 'medium' },
  // Anthropic Claude 5.5 / 5 / 4.x
  { pattern: /\bclaude-(?:opus|sonnet|haiku)-5\.5\b|\b(?:fable|mythos)-5\.2\b/i, efforts: ['off', 'low', 'medium', 'high', 'xhigh', 'max'], defaultEffort: 'high' },
  { pattern: /\bclaude-(?:opus|sonnet|haiku)-(?:5|4\.[678])\b/i, efforts: ['off', 'low', 'medium', 'high', 'max'], defaultEffort: 'high' },
  // DeepSeek V4.1 / V4 / R1 / Reasoner
  { pattern: /\bdeepseek-v4(?:\.1)?\b|\bdeepseek-(?:pro|flash)\b/i, efforts: ['off', 'low', 'high', 'max'], defaultEffort: 'high' },
  { pattern: /\bdeepseek-(?:r1|reasoner)\b/i, efforts: ['low', 'medium', 'high'], defaultEffort: 'high' },
  // Google Gemini 4 / 3.x / 2.5
  { pattern: /\bgemini-4-(?:hydrogen|neon)\b/i, efforts: ['low', 'medium', 'high', 'xhigh'], defaultEffort: 'high' },
  { pattern: /\bgemini-(?:4-(?:carbon|argon)|3\.[15678]|2\.5)\b/i, efforts: ['minimal', 'low', 'medium', 'high'], defaultEffort: 'medium' },
  // Qwen 4 / 3.x
  { pattern: /\bqwen-?4\b/i, efforts: ['off', 'low', 'high', 'xhigh'], defaultEffort: 'high' },
  { pattern: /\bqwen-?3(?:\.[578])?\b/i, efforts: ['off', 'low', 'medium', 'high'], defaultEffort: 'medium' },
  // Kimi K3 / K2.x
  { pattern: /\bkimi-k3(?:\.1)?\b|\bk3(?:-\d+k)?\b/i, efforts: ['off', 'low', 'high', 'max'], defaultEffort: 'high' },
  { pattern: /\bkimi-k2(?:\.[5678])?\b/i, efforts: ['off', 'high'], defaultEffort: 'high' },
  // Zhipu GLM 5.x
  { pattern: /\bglm-5\.[34]\b/i, efforts: ['low', 'high', 'max'], defaultEffort: 'high' },
  { pattern: /\bglm-5(?:\.[12])?\b/i, efforts: ['off', 'high', 'max'], defaultEffort: 'high' },
  // xAI Grok 4.x
  { pattern: /\bgrok-4\.[67]\b/i, efforts: ['low', 'medium', 'high', 'xhigh'], defaultEffort: 'high' },
  { pattern: /\bgrok-4\.[35]\b/i, efforts: ['off', 'low', 'medium', 'high'], defaultEffort: 'medium' },
  // MiniMax M4 / M3.1, StepFun Step 5, Ant Ring/Ling, Doubao Seed, Hunyuan, Mistral
  { pattern: /\bminimax-m4\b|\bm3\.1-flash\b/i, efforts: ['low', 'medium', 'high', 'xhigh', 'max'], defaultEffort: 'high' },
  { pattern: /\bstep-5\b/i, efforts: ['low', 'medium', 'high', 'xhigh', 'max'], defaultEffort: 'medium' },
  { pattern: /\bring-2\.6\b/i, efforts: ['high', 'xhigh'], defaultEffort: 'high' },
  { pattern: /\bdoubao-seed-2\.1\b/i, efforts: ['off', 'low', 'medium', 'high'], defaultEffort: 'medium' },
  { pattern: /\bhy4\b|\bhunyuan-?4\b/i, efforts: ['off', 'high'], defaultEffort: 'high' },
  { pattern: /\bmistral-large-4\b/i, efforts: ['low', 'medium', 'high'], defaultEffort: 'medium' },
];

const ENGLISH_EFFORT_LABELS: Record<string, string> = {
  off: 'Off',
  none: 'Off',
  minimal: 'Minimal',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  xhigh: 'Extra High',
  max: 'Max',
};

const COMPACT_EFFORT_LABELS: Record<string, string> = {
  off: 'Off',
  none: 'Off',
  minimal: 'Min',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  xhigh: 'XHigh',
  max: 'Max',
};

export function formatEffortLabel(
  effortId: string,
  _locale?: PersistentLocale,
  rawLabel?: string,
): string {
  const normalized = effortId.trim().toLowerCase();
  const mapped = ENGLISH_EFFORT_LABELS[normalized];
  if (mapped) return mapped;
  if (rawLabel && rawLabel.trim().length > 0) return rawLabel.trim();
  return effortId;
}

export function formatCompactEffortLabel(effortId: string, fallback?: string): string {
  const normalized = effortId.trim().toLowerCase();
  return COMPACT_EFFORT_LABELS[normalized] ?? fallback ?? formatEffortLabel(effortId);
}

export function sortEffortIds(ids: readonly string[]): string[] {
  return [...ids].sort((a, b) => {
    const ia = EFFORT_ORDER.indexOf(a.toLowerCase());
    const ib = EFFORT_ORDER.indexOf(b.toLowerCase());
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.localeCompare(b);
  });
}

export function inferMainstreamEfforts(
  modelId: string,
  locale: PersistentLocale,
): { efforts: ModelEffortOption[]; defaultEffort?: string } | null {
  // Prefer the unified auto-reasoning 67-model / 14-brand rules table first
  try {
    const rule = modelRule({}, { id: modelId });
    if (rule && rule.efforts && typeof rule.efforts === 'object') {
      const levels = levelsFromEfforts(rule.efforts);
      if (levels.length > 0) {
        const defaultEffort = levels.includes('medium')
          ? 'medium'
          : levels.includes('high')
            ? 'high'
            : levels[Math.floor(levels.length / 2)];
        return {
          efforts: levels.map(id => ({
            id,
            label: formatEffortLabel(id, locale),
          })),
          defaultEffort,
        };
      }
    }
  } catch {
    /* fall back to regex table below */
  }

  const match = MAINSTREAM_FALLBACK_PROFILES.find(profile => profile.pattern.test(modelId));
  if (!match) return null;
  return {
    efforts: match.efforts.map(id => ({
      id,
      label: formatEffortLabel(id, locale),
    })),
    defaultEffort: match.defaultEffort,
  };
}

function providerRank(id: string): number {
  if (id === 'deepseek-account') return 0;
  if (id === 'deepseek-official') return 1;
  return 2;
}

/**
 * Raw shape returned by DSH's `modelDirectories.directoryFor(sessionId).store`.
 * Typed structurally so the client works cleanly across DSH 0.2.x and 0.3.x
 * without coupling to private runtime internals.
 */
interface RawModelDirectoryStore {
  getSnapshot(): {
    current?: { provider: string; model: string; reasoningEffort?: string } | null;
    retainedEffort?: string;
    groups?: readonly {
      id: string;
      name?: string;
      models?: readonly {
        id: string;
        name?: string;
        description?: string;
        reasoning?: {
          efforts?: readonly { id: string; name?: string; label?: string }[];
          defaultEffort?: string;
        } | null;
      }[];
    }[];
    status?: string;
    error?: string | null;
  };
  subscribe(listener: () => void): () => void;
}

interface RawModelDirectory {
  readonly store: RawModelDirectoryStore;
  load(): Promise<unknown>;
  select(selection: { provider: string; model: string; reasoningEffort?: string }): Promise<unknown>;
}

const EMPTY_SNAPSHOT: SessionModelSnapshot = {
  available: false,
  loading: false,
  status: 'idle',
  error: null,
  current: null,
  activeChoice: null,
  choices: [],
};

export function createSessionModelBridge(
  directory: RawModelDirectory | null | undefined,
  available: boolean,
  getLocale: () => PersistentLocale,
): SessionModelBridge {
  if (!directory || !available) {
    return {
      getSnapshot: () => EMPTY_SNAPSHOT,
      subscribe: () => () => {},
      load: () => {},
      select: async () => false,
    };
  }

  let cachedRaw: unknown = null;
  let cachedLocale: PersistentLocale | null = null;
  let cachedKey = '';
  let cachedSnap: SessionModelSnapshot = EMPTY_SNAPSHOT;

  const projectSnapshot = (): SessionModelSnapshot => {
    const raw = directory.store.getSnapshot();
    const locale = getLocale();
    if (raw === cachedRaw && locale === cachedLocale) return cachedSnap;

    const rawGroups = Array.isArray(raw?.groups) ? raw.groups : [];
    const orderedGroups = [...rawGroups].sort((a, b) => providerRank(a.id) - providerRank(b.id));
    const choices: ModelCatalogChoice[] = [];

    for (const group of orderedGroups) {
      if (!group || typeof group.id !== 'string') continue;
      const providerName = group.id === 'deepseek-account'
        ? (locale === 'zh' ? 'DeepSeek 账号' : 'DeepSeek Account')
        : (typeof group.name === 'string' && group.name.trim() ? group.name.trim() : group.id);
      const models = Array.isArray(group.models) ? group.models : [];
      for (const model of models) {
        if (!model || typeof model.id !== 'string') continue;
        const modelName = typeof model.name === 'string' && model.name.trim() ? model.name.trim() : model.id;
        const rawEfforts: readonly { id: string; name?: string; label?: string }[] = Array.isArray(model.reasoning?.efforts)
          ? model.reasoning.efforts
          : [];

        let efforts: ModelEffortOption[];
        let defaultEffort = model.reasoning?.defaultEffort;
        const hasLiveReasoning = model.reasoning !== undefined && model.reasoning !== null;

        if (rawEfforts.length > 0) {
          efforts = rawEfforts
            .filter((e): e is { id: string; name?: string; label?: string } => Boolean(e && typeof e.id === 'string'))
            .map((e) => ({
              id: e.id,
              label: formatEffortLabel(e.id, locale, e.name ?? e.label),
            }));
        } else if (hasLiveReasoning) {
          efforts = [];
        } else {
          const inferred = inferMainstreamEfforts(model.id, locale);
          efforts = inferred?.efforts ?? [];
          if (!defaultEffort && inferred?.defaultEffort) {
            defaultEffort = inferred.defaultEffort;
          }
        }

        choices.push({
          providerId: group.id,
          providerName,
          modelId: model.id,
          modelName,
          description: typeof model.description === 'string' ? model.description : undefined,
          efforts,
          defaultEffort,
          hasLiveReasoning,
        });
      }
    }

    const current = raw?.current && typeof raw.current.provider === 'string' && typeof raw.current.model === 'string'
      ? {
          provider: raw.current.provider,
          model: raw.current.model,
          reasoningEffort: raw.current.reasoningEffort,
        }
      : null;

    let activeChoice = current
      ? choices.find(c => c.providerId === current.provider && c.modelId === current.model) ?? null
      : null;

    // Synthesize a choice from current selection even while catalog is still loading
    if (!activeChoice && current) {
      const inferred = inferMainstreamEfforts(current.model, locale);
      activeChoice = {
        providerId: current.provider,
        providerName: current.provider,
        modelId: current.model,
        modelName: current.model,
        efforts: inferred?.efforts ?? [],
        defaultEffort: inferred?.defaultEffort,
        hasLiveReasoning: false,
      };
    }

    const nextSnap: SessionModelSnapshot = {
      available: true,
      loading: raw?.status === 'loading' || raw?.status === 'selecting',
      status: raw?.status ?? 'idle',
      error: typeof raw?.error === 'string' ? raw.error : null,
      current,
      retainedEffort: typeof raw?.retainedEffort === 'string' ? raw.retainedEffort : undefined,
      activeChoice,
      choices,
    };

    const nextKey = JSON.stringify([locale, nextSnap]);
    cachedRaw = raw;
    cachedLocale = locale;
    if (nextKey === cachedKey) {
      return cachedSnap;
    }

    cachedKey = nextKey;
    cachedSnap = nextSnap;
    return cachedSnap;
  };

  return {
    getSnapshot: projectSnapshot,
    subscribe: (listener) => directory.store.subscribe(listener),
    load: () => {
      void directory.load().catch(() => {});
    },
    select: async (selection) => {
      try {
        const outcome = await directory.select(selection);
        return outcome !== false && !(outcome !== null && typeof outcome === 'object' && (outcome as { ok?: unknown }).ok === false);
      } catch {
        return false;
      }
    },
  };
}
