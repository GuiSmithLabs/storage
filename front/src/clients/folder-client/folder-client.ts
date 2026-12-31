import { fetchAllPages } from "@/clients/fetch-all-pages/fetch-all-pages";
import { request } from "@/clients/http-client/http-client";

export interface Folder {
  id: string;
  projectId: string;
  parentId: string | null;
  name: string;
  // Bytes dos arquivos da pasta e das subpastas
  size: number;
  createdAt: string;
  updatedAt: string;
}

export interface FolderDetail extends Folder {
  // Da raiz até a própria pasta
  path: { id: string; name: string }[];
}

const path = (id: string) => `/v1/folders/${encodeURIComponent(id)}`;

export const folderClient = {
  listAll: (projectId: string, parentId: string | null) => {
    const query = new URLSearchParams({ projectId, ...(parentId ? { parentId } : {}) });
    return fetchAllPages<Folder>(`/v1/folders?${query}`);
  },
  get: (id: string) => request<FolderDetail>(path(id)),
  create: (projectId: string, parentId: string | null, name: string) =>
    request<Folder>("/v1/folders", { method: "POST", body: { projectId, parentId, name } }),
  update: (id: string, input: { name?: string; parentId?: string | null }) =>
    request<Folder>(path(id), { method: "PATCH", body: input }),
  remove: (id: string) => request<void>(path(id), { method: "DELETE" }),
};
