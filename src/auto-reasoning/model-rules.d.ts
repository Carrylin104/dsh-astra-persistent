export interface ModelRuleResult {
  readonly family?: string;
  readonly label: string;
  readonly api?: string;
  readonly efforts: false | Record<string, string | null>;
  readonly compat?: Record<string, unknown>;
  readonly inferred?: boolean;
}

export interface ModelTemplateEntry {
  readonly id: string;
  readonly brand: string;
  readonly label: string;
  readonly modelId: string;
  readonly aliases: readonly string[];
  readonly description: string;
}

export const MODEL_TEMPLATES: readonly ModelTemplateEntry[];
export function modelIdentity(entry: unknown): string;
export function endpointKind(profile: unknown): string;
export function modelRule(profile: unknown, entry: unknown): ModelRuleResult | undefined;
export function matchesModelTemplate(template: ModelTemplateEntry, entry: unknown): boolean;
