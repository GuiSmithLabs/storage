import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { PaginationQueryDto } from "../../common/dtos/pagination.dto.js";
import type { Actor } from "../../common/types/actor.js";
import { diffChanges } from "../../common/utils/changes.utils.js";
import {
  paginate,
  paginateOutput,
} from "../../common/utils/pagination.utils.js";
import { PrismaService } from "../../database/prisma.service.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { AuditService } from "../audit/audit.service.js";
import type { CreateTokenDto, UpdateTokenDto } from "./token.dto.js";
import { generateToken, hashToken } from "./token.utils.js";

// O hash nunca sai do banco em uma resposta
const SELECT = {
  id: true,
  projectId: true,
  name: true,
  active: true,
  revokedAt: true,
  lastUsedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class TokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  create(projectId: string, data: CreateTokenDto, actor: Actor) {
    const value = generateToken();

    return this.prisma.$transaction(async (tx) => {
      if (!(await tx.project.findUnique({ where: { id: projectId } }))) {
        throw new NotFoundException();
      }
      const token = await tx.token.create({
        data: { projectId, name: data.name, tokenHash: hashToken(value) },
        select: SELECT,
      });
      await this.audit.record(tx, actor, this.entry("CREATE", token));
      return { ...token, token: value };
    });
  }

  async findAll(projectId: string, query: PaginationQueryDto) {
    const where = { projectId };
    const [tokens, total] = await Promise.all([
      this.prisma.token.findMany({
        where,
        ...paginate(query),
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        select: SELECT,
      }),
      this.prisma.token.count({ where }),
    ]);
    return paginateOutput(tokens, total, query);
  }

  update(projectId: string, id: string, data: UpdateTokenDto, actor: Actor) {
    return this.prisma.$transaction(async (tx) => {
      const before = await this.findUsable(tx, projectId, id);
      const changes = diffChanges(before, data, ["name", "active"]);
      if (Object.keys(changes).length === 0) return before;

      const token = await tx.token.update({
        where: { id },
        data: { name: data.name, active: data.active },
        select: SELECT,
      });
      await this.audit.record(tx, actor, {
        ...this.entry("UPDATE", token),
        changes,
      });
      return token;
    });
  }

  // Revogar é definitivo
  revoke(projectId: string, id: string, actor: Actor) {
    return this.prisma.$transaction(async (tx) => {
      await this.findUsable(tx, projectId, id);
      const token = await tx.token.update({
        where: { id },
        data: { active: false, revokedAt: new Date() },
        select: SELECT,
      });
      await this.audit.record(tx, actor, {
        ...this.entry("UPDATE", token),
        changes: { revoked: { from: false, to: true } },
      });
      return token;
    });
  }

  private async findUsable(
    tx: Prisma.TransactionClient,
    projectId: string,
    id: string,
  ) {
    const token = await tx.token.findFirst({
      where: { id, projectId },
      select: SELECT,
    });
    if (!token) throw new NotFoundException();
    if (token.revokedAt)
      throw new ConflictException("This token has been revoked");
    return token;
  }

  private entry(
    action: "CREATE" | "UPDATE",
    token: { id: string; name: string; projectId: string },
  ) {
    return {
      action,
      entityType: "token",
      entityId: token.id,
      entityName: token.name,
      projectId: token.projectId,
    };
  }
}
