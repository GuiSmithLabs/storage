"use client";

import { userClient } from "@/clients/user-client";
import { useList } from "./use-list";

const load = () => userClient.listAll();

export function useUsers() {
  const { items, loading, failed, refreshing, reload } = useList(load);
  return { users: items, loading, failed, refreshing, reload };
}
