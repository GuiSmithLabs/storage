"use client";

import { useCallback, useEffect, useState } from "react";
import { toLoadFailure, type LoadState } from "@/lib/load-failure/load-failure";

interface ResourceResult<T> {
  load: unknown;
  data: T | null;
  state: LoadState;
  version: number;
  refreshFailed: boolean;
}

// `load` precisa ter identidade estável (useCallback). `load` nulo = sem id na URL.
export function useResource<T>(load: (() => Promise<T>) | null) {
  const [result, setResult] = useState<ResourceResult<T> | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!load) return;
    let active = true;
    load()
      .then(
        (data) =>
          active && setResult({ load, data, state: "ready", version, refreshFailed: false }),
      )
      .catch((err) => {
        if (!active) return;
        const state = toLoadFailure(err);
        setResult((previous) =>
          // Falha passageira ao atualizar mantém o dado exibido; "não encontrado" substitui
          state === "failed" && previous?.load === load && previous.state === "ready"
            ? { ...previous, version, refreshFailed: true }
            : { load, data: null, state, version, refreshFailed: false },
        );
      });
    return () => {
      active = false;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  // Resultado de outro `load` não vale
  const current = load && result?.load === load ? result : null;
  const state: LoadState = !load ? "notFound" : (current?.state ?? "loading");

  return {
    data: current?.data ?? null,
    state,
    refreshing: current !== null && current.version !== version,
    refreshFailed: current?.refreshFailed ?? false,
    reload,
  };
}
