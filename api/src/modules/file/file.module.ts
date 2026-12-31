import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MulterModule } from "@nestjs/platform-express";
import { mkdirSync } from "node:fs";
import { diskStorage } from "multer";
import { FolderModule } from "../folder/folder.module.js";
import { DiskService, TMP_DIR } from "./disk.service.js";
import { FileController } from "./file.controller.js";
import { FileService } from "./file.service.js";
import { PublicFileController } from "./public-file.controller.js";

@Module({
  imports: [
    FolderModule,
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        storage: diskStorage({
          destination: (_req, _file, done) => {
            mkdirSync(TMP_DIR, { recursive: true });
            done(null, TMP_DIR);
          },
        }),
        // Teto do servidor; o limite da aplicação é conferido no serviço
        limits: {
          fileSize: config.getOrThrow<number>("MAX_UPLOAD_MB") * 1024 * 1024,
          files: 1,
          fields: 5,
          fieldSize: 1024,
          parts: 6,
        },
        // Sem isto, nomes com acento chegam corrompidos
        defParamCharset: "utf8",
      }),
    }),
  ],
  controllers: [FileController, PublicFileController],
  providers: [FileService, DiskService],
})
export class FileModule {}
