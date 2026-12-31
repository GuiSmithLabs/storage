import { Changes, diffChanges } from "../../common/utils/changes.utils.js";
import type { UpdateUserDTO } from "./user.dto.js";

const FIELDS = ["name", "email", "language", "active"] as const;

// A senha aparece só como alterada, nunca o valor nem o hash
export function userChanges(
  before: Record<string, unknown>,
  data: UpdateUserDTO,
): Changes {
  const changes = diffChanges(before, data, FIELDS);
  if (data.password) {
    changes.password = { from: "***", to: "***" };
  }
  return changes;
}
