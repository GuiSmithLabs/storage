import { ApiError } from "@/clients/http-client/http-client";

export type LoadFailure = "notFound" | "failed";
export type LoadState = "loading" | "ready" | LoadFailure;

export const toLoadFailure = (err: unknown): LoadFailure =>
  err instanceof ApiError && err.status === 404 ? "notFound" : "failed";
