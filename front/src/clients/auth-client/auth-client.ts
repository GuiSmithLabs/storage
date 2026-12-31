import { request } from "@/clients/http-client/http-client";

export interface LoginInput {
  email: string;
  password: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  language: string;
}

export const authClient = {
  // A resposta traz o token, mas o front o ignora: a sessão fica no cookie HttpOnly
  login: (input: LoginInput) => request<unknown>("/v1/auth/login", { method: "POST", body: input }),
  logout: () => request<void>("/v1/auth/logout", { method: "POST" }),
  me: () => request<SessionUser>("/v1/auth/me"),
};
