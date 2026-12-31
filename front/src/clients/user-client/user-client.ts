import { fetchAllPages } from "@/clients/fetch-all-pages/fetch-all-pages";
import { request } from "@/clients/http-client/http-client";

export interface User {
  id: string;
  active: boolean;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  lastLoggedAt: string | null;
  language: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  language?: string;
}

export type UpdateUserInput = Partial<CreateUserInput> & { active?: boolean };

export const userClient = {
  listAll: () => fetchAllPages<User>("/v1/users"),
  get: (id: string) => request<User>(`/v1/users/${encodeURIComponent(id)}`),
  create: (input: CreateUserInput) => request<User>("/v1/users", { method: "POST", body: input }),
  update: (id: string, input: UpdateUserInput) =>
    request<User>(`/v1/users/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
};
