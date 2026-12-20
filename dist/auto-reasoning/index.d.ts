declare const name: string;
declare const inject: readonly string[];
declare const Config: unknown;
declare function readInstalledCatalog(): Promise<unknown[]>;
declare function adapterEntries(editor: unknown): unknown[];
declare function makeReconciler(options: Record<string, unknown>): {
  schedule(): Promise<void>;
  dispose(): Promise<void>;
};
declare function apply(ctx: unknown, config: unknown): Promise<void>;

declare const LEVELS: readonly string[];
declare const LABELS: Record<string, string>;
declare const PRESETS: Record<string, unknown>;
declare const REASONING_COMPAT_KEYS: readonly string[];
declare function levelsFromEfforts(efforts: unknown): string[];
declare function catalogEfforts(model: unknown): false | Record<string, string | null>;
declare function canonicalProvider(id: unknown): string | undefined;
declare function findCatalogModel(catalog: unknown[], route: string, profile: unknown, entry: unknown): unknown;
declare function commonLevels(catalog: unknown[], route: string, profile: unknown): string[];
declare function chooseDefault(preferred: string, supported: string[]): string | undefined;
declare function reasoningCompat(source: unknown, api: string): Record<string, unknown>;
declare function compatiblePresets(api: unknown): [string, unknown][];
declare function identifyPreset(profile: unknown, entry: unknown): string;
declare function modelPresets(profile: unknown, entry: unknown): [string, unknown][];
declare function identifyModelPreset(profile: unknown, entry: unknown): string;
declare function presetOps(route: string, profile: unknown, index: number, presetId: string, preferred?: string): unknown[];
declare function automaticModel(catalog: unknown[], route: string, profile: unknown, entry: unknown): unknown;
declare function capabilities(catalog: unknown[], route: string, profile: unknown, entry: unknown): unknown;
declare function automaticOps(route: string, profile: unknown, preferred?: string, catalog?: unknown[]): unknown[];
declare function automaticPresetOps(route: string, profile: unknown, index: number, preferred?: string, catalog?: unknown[]): unknown[];
declare function strengthSelection(profile: unknown, entry: unknown): unknown;
declare function strengthOps(route: string, profile: unknown, index: number, selected: string[], preferred?: string): unknown[];
declare function upstreamOps(route: string, profile: unknown, index: number, advertised: unknown, selected: string[], preferred?: string): unknown[];
declare function upstreamRemoteContribution(): unknown;
declare function assembleProviders(providers: unknown, catalog: unknown[], preferred?: unknown): unknown[];
declare function mergeConfig(base: unknown, patch: unknown): unknown;

interface ModelRuleResult {
  readonly family?: string;
  readonly label: string;
  readonly api?: string;
  readonly efforts: false | Record<string, string | null>;
  readonly compat?: Record<string, unknown>;
  readonly inferred?: boolean;
}

interface ModelTemplateEntry {
  readonly id: string;
  readonly brand: string;
  readonly label: string;
  readonly modelId: string;
  readonly aliases: readonly string[];
  readonly description: string;
}

declare const MODEL_TEMPLATES: readonly ModelTemplateEntry[];
declare function modelIdentity(entry: unknown): string;
declare function endpointKind(profile: unknown): string;
declare function modelRule(profile: unknown, entry: unknown): ModelRuleResult | undefined;
declare function matchesModelTemplate(template: ModelTemplateEntry, entry: unknown): boolean;

declare function advertisedReasoning(entry: unknown, api: unknown, hostname: unknown): unknown;
declare function upstreamListingURL(baseURL: unknown, api: unknown): URL;
declare function readUpstreamModel(options: Record<string, unknown>): Promise<unknown>;
declare function mountUpstreamService(ctx: unknown, catalog: unknown[]): Promise<void>;

/**
 * Integrated Auto-Reasoning host plugin entry (`dsh-astra-persistent/auto-reasoning`).
 * Re-exports the complete `dsh-auto-reasoning` reconciler, model rules, policy,
 * and upstream capability service so one unified package owns both automatic
 * reasoning configuration and the GPT-6.3 Astra effort + Persistent Mode UX.
 */

declare const _default: {
    name: string;
    inject: readonly string[];
    Config: unknown;
    apply: typeof apply;
};

export { Config, LABELS, LEVELS, MODEL_TEMPLATES, type ModelRuleResult, type ModelTemplateEntry, PRESETS, REASONING_COMPAT_KEYS, adapterEntries, advertisedReasoning, apply, assembleProviders, automaticModel, automaticOps, automaticPresetOps, canonicalProvider, capabilities, catalogEfforts, chooseDefault, commonLevels, compatiblePresets, _default as default, endpointKind, findCatalogModel, identifyModelPreset, identifyPreset, inject, levelsFromEfforts, makeReconciler, matchesModelTemplate, mergeConfig, modelIdentity, modelPresets, modelRule, mountUpstreamService, name, presetOps, readInstalledCatalog, readUpstreamModel, reasoningCompat, strengthOps, strengthSelection, upstreamListingURL, upstreamOps, upstreamRemoteContribution };
