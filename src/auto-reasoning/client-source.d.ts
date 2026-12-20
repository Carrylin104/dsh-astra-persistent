export function createClientPlugin(
  React: unknown,
  policy: Record<string, unknown>,
  ui: Record<string, unknown>,
): {
  readonly name: string;
  readonly inject: readonly string[];
  apply(ctx: unknown): void;
  readonly Page: unknown;
};
