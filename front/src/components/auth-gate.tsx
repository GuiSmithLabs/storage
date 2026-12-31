"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { useSession } from "@/hooks/use-session/use-session";
import { ROUTES } from "@/lib/routes/routes";

// Páginas estáticas não têm middleware: a proteção é feita aqui, no navegador.
// A API continua sendo a barreira real (responde 401 sem cookie válido).
export function AuthGate({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(ROUTES.login);
    }
  }, [status, router]);

  if (status !== "authenticated") {
    return <FullScreenLoader />;
  }
  return <>{children}</>;
}

export function FullScreenLoader() {
  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <CircularProgress />
    </Box>
  );
}
