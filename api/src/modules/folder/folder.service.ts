import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Actor } from "../../common/types/actor.js";
import { diffChanges } from "../../common/utils/changes.utils.js";
import {
  paginate,
  paginateOutput,
} from "../../common/utils/pagination.utils.js";
import { scopeProject } from "../../common/utils/project-scope.utils.js";
import { PrismaService } from "../../database/prisma.service.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { AuditService } from "../audit/audit.service.js";
import type {
  CreateFolderDto,
  FolderListQueryDto,
  UpdateFolderDto,
} from "./folder.dto.js";

type Db = Prisma.TransactionClient;

// Duas mudanças simultâneas não podem formar um ciclo nem repetir um nome
const SERIALIZABLE = { isolationLevel: "Serializable" } as const;

@Injectable()
export class FolderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async findAll(query: FolderListQueryDto, actor: Actor) {
    const projectId = scopeProject(actor, query.projectId);
    const where = { projectId, parentId: query.parentId ?? null };
    const [folders, total] = await Promise.all([
      this.prisma.folder.findMany({
        where,
        ...paginate(query),
        orderBy: [{ name: "asc" }, { id: "asc" }],
      }),
      this.prisma.folder.count({ where }),
    ]);
    return paginateOutput(folders, total, query);
  }

  // A pasta e o caminho desde a raiz, para a trilha de navegação
  async findOne(id: string, actor: Actor) {
    const folder = await this.get(this.prisma, id, actor);
    const path = await this.ancestors(this.prisma, folder.parentId);
    return { ...folder, path: [...path, { id: folder.id, name: folder.name }] };
  }

  create(data: CreateFolderDto, actor: Actor) {
    const projectId = scopeProject(actor, data.projectId);
    const parentId = data.parentId ?? null;

    return this.transaction(async (tx) => {
      if (!(await tx.project.findUnique({ where: { id: projectId } }))) {
        throw new NotFoundException();
      }
      await this.assertFolder(tx, projectId, parentId);
      await this.assertNameIsFree(tx, projectId, parentId, data.name);

      const folder = await tx.folder.create({
        data: { projectId, parentId, name: data.name },
      });
      await this.audit.record(tx, actor, this.entry("CREATE", folder));
      return folder;
    });
  }

  update(id: string, data: UpdateFolderDto, actor: Actor) {
    return this.transaction(async (tx) => {
      const before = await this.get(tx, id, actor);
      const changes = diffChanges(before, data, ["name", "parentId"]);
      if (Object.keys(changes).length === 0) return before;

      const name = data.name ?? before.name;
      const parentId =
        data.parentId === undefined ? before.parentId : data.parentId;
      if (changes.parentId) {
        await this.assertFolder(tx, before.projectId, parentId);
        const chain = await this.ancestors(tx, parentId);
        if (chain.some((folder) => folder.id === id)) {
          throw new BadRequestException("A folder cannot be moved into itself");
        }
      }
      await this.assertNameIsFree(tx, before.projectId, parentId, name, id);

      const folder = await tx.folder.update({
        where: { id },
        data: { name, parentId },
      });
      await this.audit.record(tx, actor, {
        ...this.entry("UPDATE", folder),
        changes,
      });
      return folder;
    });
  }

  async remove(id: string, actor: Actor): Promise<void> {
    await this.transaction(async (tx) => {
      const folder = await this.get(tx, id, actor);
      const [folders, files] = await Promise.all([
        tx.folder.count({ where: { parentId: id } }),
        tx.file.count({ where: { folderId: id } }),
      ]);
      if (folders + files > 0) {
        throw new ConflictException("Only an empty folder can be deleted");
      }
      await tx.folder.delete({ where: { id } });
      await this.audit.record(tx, actor, this.entry("DELETE", folder));
    });
  }

  private async transaction<T>(run: (tx: Db) => Promise<T>): Promise<T> {
    try {
      return await this.prisma.$transaction(run, SERIALIZABLE);
    } catch (error) {
      // P2034: outra mudança na árvore venceu a disputa
      if ((error as { code?: string }).code !== "P2034") throw error;
      throw new ConflictException(
        "The folders changed at the same time, try again",
      );
    }
  }

  // Pasta de destino precisa existir na mesma aplicação; null é a raiz
  async assertFolder(db: Db, projectId: string, folderId: string | null) {
    if (
      folderId &&
      !(await db.folder.findFirst({ where: { id: folderId, projectId } }))
    ) {
      throw new NotFoundException("Folder not found");
    }
  }

  private async get(db: Db, id: string, actor: Actor) {
    const folder = await db.folder.findFirst({
      where: { id, projectId: actor.projectId },
    });
    if (!folder) throw new NotFoundException();
    return folder;
  }

  private async ancestors(db: Db, parentId: string | null) {
    const chain: { id: string; name: string }[] = [];
    let nextId = parentId;
    while (nextId && !chain.some((folder) => folder.id === nextId)) {
      const folder = await db.folder.findUnique({ where: { id: nextId } });
      if (!folder) break;
      chain.unshift({ id: folder.id, name: folder.name });
      nextId = folder.parentId;
    }
    return chain;
  }

  private async assertNameIsFree(
    db: Db,
    projectId: string,
    parentId: string | null,
    name: string,
    ignoreId?: string,
  ) {
    const other = await db.folder.findFirst({
      where: {
        projectId,
        parentId,
        name,
        id: ignoreId ? { not: ignoreId } : undefined,
      },
    });
    if (other)
      throw new ConflictException(
        "There is already a folder with this name here",
      );
  }

  private entry(
    action: "CREATE" | "UPDATE" | "DELETE",
    folder: { id: string; name: string; projectId: string },
  ) {
    return {
      action,
      entityType: "folder",
      entityId: folder.id,
      entityName: folder.name,
      projectId: folder.projectId,
    };
  }
}
