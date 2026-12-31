import { Injectable } from "@nestjs/common";
import { mkdir, rename, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export const UPLOADS_DIR = resolve("uploads");
export const TMP_DIR = resolve(UPLOADS_DIR, "tmp");

// Fronteira com o disco: os identificadores vêm sempre do banco
@Injectable()
export class DiskService {
  path(file: { projectId: string; id: string }): string {
    return resolve(UPLOADS_DIR, file.projectId, file.id);
  }

  async store(
    temporaryPath: string,
    file: { projectId: string; id: string },
  ): Promise<void> {
    const target = this.path(file);
    await mkdir(dirname(target), { recursive: true });
    await rename(temporaryPath, target);
  }

  async delete(path: string): Promise<void> {
    await rm(path, { force: true });
  }
}
