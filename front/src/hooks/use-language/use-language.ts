"use client";

import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { userClient } from "@/clients/user-client/user-client";
import { useSession } from "@/hooks/use-session/use-session";
import { applyLanguage, otherLanguage } from "@/i18n";

// Alterna entre pt-BR e en-US: aplica na hora, guarda no navegador e, com sessão, na conta do usuário
export function useLanguage() {
  const { i18n } = useTranslation();
  const { user } = useSession();

  const toggle = useCallback(() => {
    const next = otherLanguage(i18n.language);
    applyLanguage(next);
    if (user) {
      // Falha ao salvar não desfaz a troca: a escolha continua valendo neste navegador
      void userClient.update(user.id, { language: next }).catch(() => undefined);
    }
  }, [i18n, user]);

  return { language: i18n.language, toggle };
}
