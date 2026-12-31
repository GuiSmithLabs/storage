import type { UpdateUserDTO } from "./user.dto.js";

const FIELDS = ["name", "email", "language", "active"] as const;

// O que mudou, para a auditoria. A senha aparece só como alterada, nunca o valor nem o hash
export function userChanges(
  before: Record<string, unknown>,
  data: UpdateUserDTO,
) {
  const changes: Record<
    string,
    { from: string | boolean; to: string | boolean }
  > = {};
  for (const field of FIELDS) {
    const value = data[field];
    if (value !== undefined && value !== before[field]) {
      changes[field] = { from: before[field] as string | boolean, to: value };
    }
  }
  if (data.password) {
    changes.password = { from: "***", to: "***" };
  }
  return changes;
}
