"use client";

import { useCallback } from "react";
import { userClient } from "@/clients/user-client/user-client";
import { useResource } from "@/hooks/use-resource/use-resource";

export function useUser(id: string | null) {
  const load = useCallback(() => userClient.get(id!), [id]);
  const { data, state } = useResource(id ? load : null);
  return { user: data, state };
}
