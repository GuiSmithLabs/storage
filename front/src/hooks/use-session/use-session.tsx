"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { authClient, type SessionUser } from "@/clients/auth-client/auth-client";
import { applyLanguage, isLanguage } from "@/i18n";

type SessionStatus = "loading" | "authenticated" | "unauthenticated";

interface SessionContextValue {
  status: SessionStatus;
  user: SessionUser | null;
  refresh: () => Promise<void>;
  clear: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

// Em páginas estáticas não há como validar o cookie no servidor: a sessão é confirmada
// no navegador chamando a API (o cookie HttpOnly vai junto automaticamente).
export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [user, setUser] = useState<SessionUser | null>(null);

  const applyMe = useCallback((me: SessionUser | null) => {
    setUser(me);
    // O idioma salvo na conta vale sobre o do navegador
    if (me && isLanguage(me.language)) applyLanguage(me.language);
    setStatus(me ? "authenticated" : "unauthenticated");
  }, []);

  const refresh = useCallback(async () => {
    applyMe(await authClient.me().catch(() => null));
  }, [applyMe]);

  const clear = useCallback(() => applyMe(null), [applyMe]);

  useEffect(() => {
    // setState só dentro do callback assíncrono (não de forma síncrona no efeito)
    void authClient
      .me()
      .catch(() => null)
      .then(applyMe);
  }, [applyMe]);

  const value = useMemo(() => ({ status, user, refresh, clear }), [status, user, refresh, clear]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside SessionProvider");
  }
  return context;
}
