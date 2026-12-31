import { fetchAllPages } from "@/clients/fetch-all-pages/fetch-all-pages";
import { API_BASE_URL, ApiError, request } from "@/clients/http-client/http-client";

export interface FileEntry {
  id: string;
  projectId: string;
  folderId: string | null;
  name: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
  updatedAt: string;
}

const path = (id: string) => `/v1/files/${encodeURIComponent(id)}`;

export const fileClient = {
  listAll: (projectId: string, folderId: string | null) => {
    const query = new URLSearchParams({ projectId, ...(folderId ? { folderId } : {}) });
    return fetchAllPages<FileEntry>(`/v1/files?${query}`);
  },
  update: (id: string, input: { name?: string; folderId?: string | null }) =>
    request<FileEntry>(path(id), { method: "PATCH", body: input }),
  remove: (id: string) => request<void>(path(id), { method: "DELETE" }),
  // XMLHttpRequest porque o fetch não informa o andamento do envio
  upload: (
    projectId: string,
    folderId: string | null,
    file: File,
    onProgress: (percent: number) => void,
  ) =>
    new Promise<FileEntry>((resolve, reject) => {
      const form = new FormData();
      form.append("projectId", projectId);
      if (folderId) form.append("folderId", folderId);
      form.append("file", file, file.name);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_BASE_URL}/v1/files`);
      xhr.withCredentials = true;
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
      };
      xhr.onload = () => {
        if (xhr.status < 200 || xhr.status >= 300) {
          reject(new ApiError(xhr.status, xhr.statusText));
          return;
        }
        try {
          resolve(JSON.parse(xhr.responseText) as FileEntry);
        } catch {
          // Sem isto a promessa nunca terminaria e travaria a fila de envios
          reject(new ApiError(xhr.status, "invalid response"));
        }
      };
      xhr.onerror = () => reject(new ApiError(0, "network error"));
      xhr.send(form);
    }),
};
