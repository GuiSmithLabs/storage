import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { Auth } from "../../common/decorators/auth.decorator.js";
import { CurrentActor } from "../../common/decorators/current-actor.decorator.js";
import { AuthMode } from "../../common/guards/auth-mode.js";
import type { Actor } from "../../common/types/actor.js";
import { FileListQueryDto, UpdateFileDto, UploadFileDto } from "./file.dto.js";
import { FileService, type UploadedContent } from "./file.service.js";
import { UploadCleanupInterceptor } from "./upload-cleanup.interceptor.js";

@ApiTags("files")
@Auth(AuthMode.ANY)
@Controller({ version: "1", path: "files" })
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Get()
  findAll(@Query() query: FileListQueryDto, @CurrentActor() actor: Actor) {
    return this.fileService.findAll(query, actor);
  }

  @Get(":id")
  findOne(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentActor() actor: Actor,
  ) {
    return this.fileService.findOne(id, actor);
  }

  // O guard roda antes do interceptor: sem autenticação nada é gravado em disco
  @Post()
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      required: ["file"],
      properties: {
        file: { type: "string", format: "binary" },
        folderId: { type: "string", format: "uuid" },
        projectId: {
          type: "string",
          format: "uuid",
          description: "Required for users",
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor("file"), UploadCleanupInterceptor)
  upload(
    @UploadedFile() file: UploadedContent | undefined,
    @Body() data: UploadFileDto,
    @CurrentActor() actor: Actor,
  ) {
    return this.fileService.upload(file, data, actor);
  }

  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() data: UpdateFileDto,
    @CurrentActor() actor: Actor,
  ) {
    return this.fileService.update(id, data, actor);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentActor() actor: Actor) {
    return this.fileService.remove(id, actor);
  }
}
