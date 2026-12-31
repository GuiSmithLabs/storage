"use client";

import { useCallback, useState } from "react";
import { fileErrorKey, type ExplorerAction } from "@/lib/file-errors/file-errors";

export function useExplorerActions(reload: () => void) {
  const [busy, setBusy] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const run = useCallback(
    async (action: ExplorerAction, work: () => Promise<unknown>) => {
      setBusy(true);
      setErrorKey(null);
      try {
        await work();
      } catch (error) {
        setErrorKey(fileErrorKey(action, error));
      } finally {
        setBusy(false);
        // Também depois do erro: a tela pode estar desatualizada
        reload();
      }
    },
    [reload],
  );

  return { busy, errorKey, run, dismissError: () => setErrorKey(null) };
}
