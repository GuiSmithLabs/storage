"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { I18nextProvider } from "react-i18next";
import i18n, { LANGUAGE_STORAGE_KEY, resolveLanguage } from "@/i18n";
import { SessionProvider } from "@/hooks/use-session/use-session";
import { theme } from "@/lib/theme/theme";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    const language = resolveLanguage(
      localStorage.getItem(LANGUAGE_STORAGE_KEY),
      navigator.language,
    );
    void i18n.changeLanguage(language);
  }, []);

  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <I18nextProvider i18n={i18n}>
          <SessionProvider>{children}</SessionProvider>
        </I18nextProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
