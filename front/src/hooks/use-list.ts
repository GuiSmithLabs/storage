"use client";

import { useCallback, useEffect, useState } from "react";

interface ListResult<T> {
  load: unknown;
  version: number;
  items: T[];
  failed: boolean;
}

// `load` precisa ter identidade estável (useCallback): quando ela muda, a lista é recarregada.
// `load` nulo = nada a carregar (ex.: nenhum projeto selecionado).
export function useList<T>(load: (() => Promise<T[]>) | null) {
  const [result, setResult] = useState<ListResult<T> | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!load) return;
    let active = true;
    load()
      .then((items) => active && setResult({ load, version, items, failed: false }))
      .catch(
        () =>
          active &&
          // Uma atualização que falha não apaga o que já estava na tela
          setResult((previous) => ({
            load,
            version,
            items: previous?.load === load ? previous.items : [],
            failed: true,
          })),
      );
    return () => {
      active = false;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  // Resultado de outro `load` não vale: evita mostrar a lista do projeto anterior
  const current = result?.load === load ? result : null;

  return {
    items: current?.items ?? [],
    loading: load !== null && current === null,
    failed: current?.failed ?? false,
    // Recarga em andamento: os itens anteriores continuam disponíveis até a resposta chegar
    refreshing: current !== null && current.version !== version,
    reload,
  };
}
