import { ApiError } from "@/clients/http-client/http-client";

export type ExplorerAction = "create" | "rename" | "move" | "delete" | "upload";

// Chave de tradução do que deu errado, conforme a ação e a resposta da API
export function fileErrorKey(action: ExplorerAction, error: unknown): string {
  const status = error instanceof ApiError ? error.status : 0;
  if (status === 409) {
    return action === "delete" ? "explorer.errors.notEmpty" : "explorer.errors.nameInUse";
  }
  if (status === 413) return "explorer.errors.tooLarge";
  if (status === 404) return "explorer.errors.gone";
  return action === "upload" ? "explorer.errors.uploadFailed" : "explorer.errors.actionFailed";
}
