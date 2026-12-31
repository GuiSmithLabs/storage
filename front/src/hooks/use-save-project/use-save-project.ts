"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  projectClient,
  type CreateProjectInput,
  type UpdateProjectInput,
} from "@/clients/project-client/project-client";
import { ROUTES } from "@/lib/routes/routes";

// `id` ausente = criação, que leva à edição (onde se geram os tokens); edição volta à lista
export function useSaveProject(id?: string) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const save = useCallback(
    async (input: CreateProjectInput | UpdateProjectInput) => {
      setSaving(true);
      setFailed(false);
      try {
        if (id) {
          await projectClient.update(id, input);
          router.push(ROUTES.projects);
        } else {
          const created = await projectClient.create(input as CreateProjectInput);
          router.push(ROUTES.editProject(created.id));
        }
      } catch {
        setFailed(true);
        setSaving(false);
      }
    },
    [id, router],
  );

  return { save, saving, failed };
}
