import { Injectable, NotFoundException } from "@nestjs/common";
import type { PaginationQueryDto } from "../../common/dtos/pagination.dto.js";
import type { Actor } from "../../common/types/actor.js";
import { diffChanges } from "../../common/utils/changes.utils.js";
import {
  paginate,
  paginateOutput,
} from "../../common/utils/pagination.utils.js";
import { PrismaService } from "../../database/prisma.service.js";
import { AuditService } from "../audit/audit.service.js";
import type { CreateProjectDto, UpdateProjectDto } from "./project.dto.js";

const FIELDS = ["name", "description", "active", "maxFileSizeMb"] as const;

@Injectable()
export class ProjectService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  create(data: CreateProjectDto, actor: Actor) {
    return this.prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          name: data.name,
          description: data.description,
          maxFileSizeMb: data.maxFileSizeMb,
        },
      });
      await this.audit.record(tx, actor, {
        action: "CREATE",
        entityType: "project",
        entityId: project.id,
        entityName: project.name,
        projectId: project.id,
      });
      return project;
    });
  }

  async findAll(query: PaginationQueryDto) {
    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        ...paginate(query),
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      }),
      this.prisma.project.count(),
    ]);
    return paginateOutput(projects, total, query);
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException();
    return project;
  }

  update(id: string, data: UpdateProjectDto, actor: Actor) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.project.findUnique({ where: { id } });
      if (!before) throw new NotFoundException();

      const changes = diffChanges(before, data, FIELDS);
      if (Object.keys(changes).length === 0) return before;

      const project = await tx.project.update({
        where: { id },
        data: {
          name: data.name,
          description: data.description,
          active: data.active,
          maxFileSizeMb: data.maxFileSizeMb,
        },
      });
      await this.audit.record(tx, actor, {
        action: "UPDATE",
        entityType: "project",
        entityId: id,
        entityName: project.name,
        projectId: id,
        changes,
      });
      return project;
    });
  }
}
