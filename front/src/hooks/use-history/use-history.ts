"use client";

import { useCallback } from "react";
import { auditClient } from "@/clients/audit-client/audit-client";
import { useResource } from "@/hooks/use-resource/use-resource";

export function useHistory(type: string | null, id: string | null, page: number) {
  const load = useCallback(() => auditClient.list(type!, id!, page), [type, id, page]);
  return useResource(type && id ? load : null);
}
