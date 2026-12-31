"use client";

import { useCallback, useState } from "react";
import { tokenClient, type CreatedToken, type Token } from "@/clients/token-client/token-client";
import { useList } from "@/hooks/use-list/use-list";

export function useProjectTokens(projectId: string) {
  const load = useCallback(() => tokenClient.listAll(projectId), [projectId]);
  const { items: tokens, loading, failed, refreshing, reload } = useList(load);
  const [busy, setBusy] = useState(false);
  const [actionFailed, setActionFailed] = useState(false);
  // Único momento em que o token em texto puro existe no navegador
  const [created, setCreated] = useState<CreatedToken | null>(null);

  const run = useCallback(
    async (action: () => Promise<unknown>) => {
      setBusy(true);
      setActionFailed(false);
      try {
        await action();
        reload();
      } catch {
        setActionFailed(true);
      } finally {
        setBusy(false);
      }
    },
    [reload],
  );

  return {
    tokens,
    loading,
    failed,
    refreshing,
    refresh: () => {
      setActionFailed(false);
      reload();
    },
    busy,
    actionFailed,
    created,
    dismissCreated: () => setCreated(null),
    create: (name: string) =>
      run(async () => setCreated(await tokenClient.create(projectId, name))),
    rename: (token: Token, name: string) =>
      run(() => tokenClient.update(projectId, token.id, { name })),
    toggle: (token: Token) =>
      run(() => tokenClient.update(projectId, token.id, { active: !token.active })),
    revoke: (token: Token) => run(() => tokenClient.revoke(projectId, token.id)),
  };
}
