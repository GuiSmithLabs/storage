import { fetchAllPages } from "@/clients/fetch-all-pages/fetch-all-pages";
import { request } from "@/clients/http-client/http-client";

export interface Token {
  id: string;
  projectId: string;
  name: string;
  active: boolean;
  revokedAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

// O token em texto puro só vem na criação e nunca mais pode ser consultado
export interface CreatedToken extends Token {
  token: string;
}

const base = (projectId: string) => `/v1/projects/${encodeURIComponent(projectId)}/tokens`;
const path = (projectId: string, id: string) => `${base(projectId)}/${encodeURIComponent(id)}`;

export const tokenClient = {
  listAll: (projectId: string) => fetchAllPages<Token>(base(projectId)),
  create: (projectId: string, name: string) =>
    request<CreatedToken>(base(projectId), { method: "POST", body: { name } }),
  update: (projectId: string, id: string, input: { name?: string; active?: boolean }) =>
    request<Token>(path(projectId, id), { method: "PATCH", body: input }),
  revoke: (projectId: string, id: string) =>
    request<Token>(`${path(projectId, id)}/revoke`, { method: "POST" }),
};
