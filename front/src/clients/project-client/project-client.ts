import { fetchAllPages } from "@/clients/fetch-all-pages/fetch-all-pages";
import { request } from "@/clients/http-client/http-client";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  maxFileSizeMb: number;
  // Bytes de todos os arquivos da aplicação
  size: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  description?: string | null;
  maxFileSizeMb?: number;
}

export type UpdateProjectInput = Partial<CreateProjectInput> & { active?: boolean };

const path = (id: string) => `/v1/projects/${encodeURIComponent(id)}`;

export const projectClient = {
  listAll: () => fetchAllPages<Project>("/v1/projects"),
  get: (id: string) => request<Project>(path(id)),
  create: (input: CreateProjectInput) =>
    request<Project>("/v1/projects", { method: "POST", body: input }),
  update: (id: string, input: UpdateProjectInput) =>
    request<Project>(path(id), { method: "PATCH", body: input }),
};
