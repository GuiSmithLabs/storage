export type ChangeValue = string | number | boolean | null;
export type Changes = Record<string, { from: ChangeValue; to: ChangeValue }>;

// O que mudou entre o registro atual e o pedido; campo ausente no pedido não mudou
export function diffChanges(
  before: Record<string, unknown>,
  data: object,
  fields: readonly string[],
): Changes {
  const changes: Changes = {};
  const next = data as Record<string, unknown>;
  for (const field of fields) {
    const value = next[field];
    if (value !== undefined && value !== before[field]) {
      changes[field] = {
        from: before[field] as ChangeValue,
        to: value as ChangeValue,
      };
    }
  }
  return changes;
}
