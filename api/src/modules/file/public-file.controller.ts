import { Controller, Get, Next, Param, Query, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import type { NextFunction, Response } from "express";
import { fileHeaders } from "./file-headers.utils.js";
import { FileService } from "./file.service.js";

// Público e sem versão: é o link que as aplicações guardam
@ApiTags("public")
@Controller("files")
export class PublicFileController {
  constructor(private readonly fileService: FileService) {}

  @Get(":slug")
  async download(
    @Param("slug") slug: string,
    @Query("download") download: string | undefined,
    @Res() res: Response,
    @Next() next: NextFunction,
  ) {
    const { file, path } = await this.fileService.findBySlug(slug);
    res.sendFile(
      path,
      {
        headers: fileHeaders(file, download === "1"),
        cacheControl: false,
        dotfiles: "allow",
      },
      (error) => error && !res.headersSent && next(error),
    );
  }
}
