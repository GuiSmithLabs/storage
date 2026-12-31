"use client";

import { useCallback } from "react";
import { folderClient } from "@/clients/folder-client/folder-client";
import { useResource } from "@/hooks/use-resource/use-resource";

export function useFolder(id: string | null) {
  const load = useCallback(() => folderClient.get(id!), [id]);
  return useResource(id ? load : null);
}
