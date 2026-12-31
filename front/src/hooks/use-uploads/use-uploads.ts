"use client";

import { useCallback, useRef, useState } from "react";
import { fileClient } from "@/clients/file-client/file-client";
import { fileErrorKey } from "@/lib/file-errors/file-errors";

export interface Upload {
  key: number;
  name: string;
  progress: number;
  errorKey?: string;
}

// Envia um arquivo por vez. O destino fica guardado, então mudar de pasta não desvia o envio
// Vive na página, acima do explorador: trocar de pasta não pode sumir com o andamento nem com os erros
export function useUploads() {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const nextKey = useRef(0);
  const queue = useRef(Promise.resolve());
  const listener = useRef<() => void>(() => undefined);
  // Quem está na tela se inscreve para se atualizar a cada envio concluído
  const subscribe = useCallback((onUploaded: () => void) => {
    listener.current = onUploaded;
    return () => {
      listener.current = () => undefined;
    };
  }, []);

  const patch = (key: number, change: Partial<Upload>) =>
    setUploads((list) => list.map((item) => (item.key === key ? { ...item, ...change } : item)));
  const dismiss = useCallback(
    (key: number) => setUploads((list) => list.filter((item) => item.key !== key)),
    [],
  );

  const add = useCallback(
    (projectId: string, folderId: string | null, files: File[]) => {
      for (const file of files) {
        const key = nextKey.current++;
        setUploads((list) => [...list, { key, name: file.name, progress: 0 }]);
        queue.current = queue.current.then(async () => {
          try {
            await fileClient.upload(projectId, folderId, file, (progress) =>
              patch(key, { progress }),
            );
            dismiss(key);
            listener.current();
          } catch (error) {
            patch(key, { errorKey: fileErrorKey("upload", error) });
          }
        });
      }
    },
    [dismiss],
  );

  return { uploads, add, dismiss, subscribe };
}
