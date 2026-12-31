import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";
import { Prisma } from "../../generated/prisma/client.js";
import {
  paginate,
  paginateOutput,
} from "../../common/utils/pagination.utils.js";
import type { Actor } from "../../common/types/actor.js";
import type { AuditLogQueryDto } from "./audit.dto.js";

export interface AuditEntry {
  action: "CREATE" | "UPDATE" | "DELETE";
  entityType: string;
  entityId: string;
  entityName: string;
  projectId?: string;
  changes?: Prisma.InputJsonObject;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  // Recebe a transação da mudança: ou os dois são gravados, ou nenhum
  async record(
    tx: Prisma.TransactionClient,
    actor: Actor,
    entry: AuditEntry,
  ): Promise<void> {
    // Salvar sem mudar nada não é uma edição
    if (
      entry.action === "UPDATE" &&
      entry.changes &&
      Object.keys(entry.changes).length === 0
    ) {
      return;
    }
    await tx.auditLog.create({
      data: {
        ...entry,
        actorType: actor.type,
        actorId: actor.id,
        actorName: actor.name,
      },
    });
  }

  async findAll(query: AuditLogQueryDto) {
    const { entityType, entityId, projectId } = query;
    const where = { entityType, entityId, projectId };
    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        ...paginate(query),
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return paginateOutput(logs, total, query);
  }
}
