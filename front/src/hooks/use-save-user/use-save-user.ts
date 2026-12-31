"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  userClient,
  type CreateUserInput,
  type UpdateUserInput,
} from "@/clients/user-client/user-client";
import { ROUTES } from "@/lib/routes/routes";
import { toSaveUserError, type SaveUserError } from "@/lib/user-errors/user-errors";

// `id` ausente = criação; presente = edição. Ao salvar, volta para a listagem.
export function useSaveUser(id?: string) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<SaveUserError | null>(null);

  const save = useCallback(
    async (input: CreateUserInput | UpdateUserInput) => {
      setSaving(true);
      setError(null);
      try {
        await (id ? userClient.update(id, input) : userClient.create(input as CreateUserInput));
        router.push(ROUTES.users);
      } catch (err) {
        setError(toSaveUserError(err));
        setSaving(false);
      }
    },
    [id, router],
  );

  return { save, saving, error };
}
