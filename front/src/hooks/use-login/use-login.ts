"use client";

import { useCallback, useState } from "react";
import { authClient, type LoginInput } from "@/clients/auth-client/auth-client";
import { ApiError } from "@/clients/http-client/http-client";
import { useSession } from "@/hooks/use-session/use-session";

export type LoginError = "invalidCredentials" | "genericError";

export function useLogin() {
  const { refresh } = useSession();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<LoginError | null>(null);

  const login = useCallback(
    async (input: LoginInput) => {
      setSubmitting(true);
      setError(null);
      try {
        await authClient.login(input);
        await refresh();
      } catch (err) {
        setError(
          err instanceof ApiError && err.status === 401 ? "invalidCredentials" : "genericError",
        );
      } finally {
        setSubmitting(false);
      }
    },
    [refresh],
  );

  return { login, submitting, error };
}
