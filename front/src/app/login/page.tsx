"use client";

import { FullScreenLoader } from "@/components/auth-gate";
import { LoginForm } from "@/components/login-form";
import { Redirect } from "@/components/redirect";
import { useSession } from "@/hooks/use-session/use-session";
import { ROUTES } from "@/lib/routes/routes";

export default function LoginPage() {
  const { status } = useSession();

  if (status === "loading") return <FullScreenLoader />;
  if (status === "authenticated") return <Redirect to={ROUTES.home} />;
  return <LoginForm />;
}
