"use client";

import { useCallback } from "react";
import { authClient } from "@/clients/auth-client/auth-client";
import { useSession } from "@/hooks/use-session/use-session";

export function useLogout() {
  const { clear } = useSession();

  return useCallback(async () => {
    try {
      await authClient.logout();
    } finally {
      // Mesmo que a chamada falhe, a tela volta ao login; a sessão real expira em 8h
      clear();
    }
  }, [clear]);
}
