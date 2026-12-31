"use client";

import { useCallback } from "react";
import { projectClient } from "@/clients/project-client/project-client";
import { useResource } from "@/hooks/use-resource/use-resource";

export function useProject(id: string | null) {
  const load = useCallback(() => projectClient.get(id!), [id]);
  const { data, state } = useResource(id ? load : null);
  return { project: data, state };
}
