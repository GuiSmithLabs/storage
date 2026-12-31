import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomBytes } from "node:crypto";
import type { Actor } from "../../common/types/actor.js";
import { diffChanges } from "../../common/utils/changes.utils.js";
import {
  paginate,
  paginateOutput,
} from "../../common/utils/pagination.utils.js";
import { scopeProject } from "../../common/utils/project-scope.utils.js";
import {
  addToFolders,
  addToProject,
  lockProject,
} from "../../common/utils/size.utils.js";
import { PrismaService } from "../../database/prisma.service.js";
import type { File, Prisma } from "../../generated/prisma/client.js";
import { AuditService } from "../audit/audit.service.js";
import { FolderService } from "../folder/folder.service.js";
import { DiskService } from "./disk.service.js";
import { cleanFileName, namePrefix, numberedName } from "./file-name.utils.js";
import type {
  FileListQueryDto,
  UpdateFileDto,
  UploadFileDto,
} from "./file.dto.js";

export interface UploadedContent {
  path: string;
  originalname: string;
  mimetype: string;
  size: number;
}

const MB = 1024 * 1024;

@Injectable()
export class FileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly folders: FolderService,
    private readonly disk: DiskService,
    private readonly config: ConfigService,
  ) {}

  async findAll(query: FileListQueryDto, actor: Actor) {
    const projectId = scopeProject(actor, query.projectId);
    const where = { projectId, folderId: query.folderId ?? null };
    const [files, total] = await Promise.all([
      this.prisma.file.findMany({
        where,
        ...paginate(query),
        orderBy: [{ name: "asc" }, { id: "asc" }],
      }),
      this.prisma.file.count({ where }),
    ]);
    return paginateOutput(
      files.map((file) => this.present(file)),
      total,
      query,
    );
  }

  async findOne(id: string, actor: Actor) {
    return this.present(await this.get(this.prisma, id, actor));
  }

  // Entrega pública: quem tem o link lê o arquivo
  async findBySlug(publicSlug: string) {
    const file = await this.prisma.file.findUnique({ where: { publicSlug } });
    if (!file) throw new NotFoundException();
    return { file, path: this.disk.path(file) };
  }

  // O temporário é apagado pelo interceptor quando algo falha
  async upload(
    content: UploadedContent | undefined,
    data: UploadFileDto,
    actor: Actor,
  ) {
    if (!content) throw new BadRequestException("file is required");
    const projectId = scopeProject(actor, data.projectId);
    const folderId = data.folderId ?? null;
    let stored: string | undefined;

    try {
      return await this.prisma.$transaction(async (tx) => {
        await lockProject(tx, projectId);
        const project = await tx.project.findUnique({
          where: { id: projectId },
        });
        if (!project) throw new NotFoundException();
        if (content.size > project.maxFileSizeMb * MB) {
          throw new PayloadTooLargeException(
            `The limit of this application is ${project.maxFileSizeMb} MB`,
          );
        }
        await this.folders.assertFolder(tx, projectId, folderId);

        const file = await tx.file.create({
          data: {
            projectId,
            folderId,
            name: await this.freeName(
              tx,
              projectId,
              folderId,
              cleanFileName(content.originalname),
            ),
            publicSlug: randomBytes(32).toString("base64url"),
            mimeType: content.mimetype.slice(0, 255),
            size: content.size,
          },
        });
        await addToFolders(tx, folderId, file.size);
        await addToProject(tx, projectId, file.size);
        await this.audit.record(tx, actor, this.entry("CREATE", file));
        await this.disk.store(content.path, file);
        stored = this.disk.path(file);
        return this.present(file);
      });
    } catch (error) {
      // Se o banco desistir depois de o arquivo chegar ao destino, ele não fica órfão
      if (stored) await this.disk.delete(stored);
      throw error;
    }
  }

  update(id: string, data: UpdateFileDto, actor: Actor) {
    return this.prisma.$transaction(async (tx) => {
      const before = await this.getLocked(tx, id, actor);
      const changes = diffChanges(before, data, ["name", "folderId"]);
      if (Object.keys(changes).length === 0) return this.present(before);

      const folderId =
        data.folderId === undefined ? before.folderId : data.folderId;
      await this.folders.assertFolder(tx, before.projectId, folderId);
      const name = await this.freeName(
        tx,
        before.projectId,
        folderId,
        data.name ?? before.name,
        id,
      );

      const file = await tx.file.update({
        where: { id },
        data: { name, folderId },
      });
      if (folderId !== before.folderId) {
        await addToFolders(tx, before.folderId, -before.size);
        await addToFolders(tx, folderId, before.size);
      }
      await this.audit.record(tx, actor, {
        ...this.entry("UPDATE", file),
        changes: diffChanges(before, file, ["name", "folderId"]),
      });
      return this.present(file);
    });
  }

  async remove(id: string, actor: Actor): Promise<void> {
    const file = await this.prisma.$transaction(async (tx) => {
      const found = await this.getLocked(tx, id, actor);
      await tx.file.delete({ where: { id } });
      await addToFolders(tx, found.folderId, -found.size);
      await addToProject(tx, found.projectId, -found.size);
      await this.audit.record(tx, actor, this.entry("DELETE", found));
      return found;
    });
    // Depois do commit: se a exclusão falhar no banco, o conteúdo continua lá
    await this.disk.delete(this.disk.path(file));
  }

  private present(file: File) {
    const base = this.config
      .getOrThrow<string>("PUBLIC_URL")
      .replace(/\/+$/, "");
    return { ...file, url: `${base}/files/${file.publicSlug}` };
  }

  private async get(db: Prisma.TransactionClient, id: string, actor: Actor) {
    const file = await db.file.findFirst({
      where: { id, projectId: actor.projectId },
    });
    if (!file) throw new NotFoundException();
    return file;
  }

  // Lê de novo depois de travar: outra mudança pode ter terminado nesse meio tempo
  private async getLocked(
    db: Prisma.TransactionClient,
    id: string,
    actor: Actor,
  ) {
    const { projectId } = await this.get(db, id, actor);
    await lockProject(db, projectId);
    return this.get(db, id, actor);
  }

  // Uma consulta só: a mesma pasta pode ter centenas de "image.png"
  private async freeName(
    db: Prisma.TransactionClient,
    projectId: string,
    folderId: string | null,
    wanted: string,
    ignoreId?: string,
  ) {
    const similar = await db.file.findMany({
      where: {
        projectId,
        folderId,
        name: { startsWith: namePrefix(wanted) },
        id: ignoreId ? { not: ignoreId } : undefined,
      },
      select: { name: true },
    });
    const taken = new Set(similar.map((file) => file.name));
    let name = wanted;
    for (let number = 2; taken.has(name); number++)
      name = numberedName(wanted, number);
    return name;
  }

  private entry(action: "CREATE" | "UPDATE" | "DELETE", file: File) {
    return {
      action,
      entityType: "file",
      entityId: file.id,
      entityName: file.name,
      projectId: file.projectId,
    };
  }
}
