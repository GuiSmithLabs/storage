"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FullScreenLoader } from "./auth-gate";

// Redirecionamento no navegador (export estático não suporta redirect() de servidor)
export function Redirect({ to }: { to: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(to);
  }, [router, to]);

  return <FullScreenLoader />;
}
