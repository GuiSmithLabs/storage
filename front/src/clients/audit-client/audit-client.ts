import { request } from "@/clients/http-client/http-client";

export interface AuditLog {
  id: string;
  action: "CREATE" | "UPDATE" | "DELETE";
  entityType: string;
  entityId: string;
  entityName: string;
  actorType: "USER" | "TOKEN" | "SYSTEM";
  actorName: string;
  changes: Record<string, { from: unknown; to: unknown }> | null;
  createdAt: string;
}

export interface AuditLogPage {
  data: AuditLog[];
  meta: { total: number; lastPage: number; currentPage: number };
}

export const auditClient = {
  list: (entityType: string, entityId: string, page: number) => {
    const query = new URLSearchParams({ entityType, entityId, page: String(page), size: "20" });
    return request<AuditLogPage>(`/v1/audit-logs?${query}`);
  },
};
