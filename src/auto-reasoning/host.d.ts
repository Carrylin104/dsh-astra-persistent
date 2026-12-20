export const name: string;
export const inject: readonly string[];
export const Config: unknown;
export function readInstalledCatalog(): Promise<unknown[]>;
export function adapterEntries(editor: unknown): unknown[];
export function makeReconciler(options: Record<string, unknown>): {
  schedule(): Promise<void>;
  dispose(): Promise<void>;
};
export function apply(ctx: unknown, config: unknown): Promise<void>;
