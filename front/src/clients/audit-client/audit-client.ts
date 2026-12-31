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
  // O histórico de uma aplicação traz também o que aconteceu dentro dela, inclusive exclusões
  list: (entityType: string, entityId: string, page: number) => {
    const filter: Record<string, string> =
      entityType === "project" ? { projectId: entityId } : { entityType, entityId };
    const query = new URLSearchParams({ ...filter, page: String(page), size: "20" });
    return request<AuditLogPage>(`/v1/audit-logs?${query}`);
  },
};
