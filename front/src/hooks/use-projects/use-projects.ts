"use client";

import { projectClient } from "@/clients/project-client/project-client";
import { useList } from "@/hooks/use-list/use-list";

const load = () => projectClient.listAll();

export function useProjects() {
  const { items, loading, failed, refreshing, reload } = useList(load);
  return { projects: items, loading, failed, refreshing, reload };
}
