import { ApiError } from "@/clients/http-client/http-client";

export type SaveUserError = "emailInUse" | "genericError";

// 409 = e-mail já usado por outro usuário
export const toSaveUserError = (err: unknown): SaveUserError =>
  err instanceof ApiError && err.status === 409 ? "emailInUse" : "genericError";
