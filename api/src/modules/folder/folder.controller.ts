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
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Auth } from "../../common/decorators/auth.decorator.js";
import { CurrentActor } from "../../common/decorators/current-actor.decorator.js";
import { AuthMode } from "../../common/guards/auth-mode.js";
import type { Actor } from "../../common/types/actor.js";
import {
  CreateFolderDto,
  FolderListQueryDto,
  UpdateFolderDto,
} from "./folder.dto.js";
import { FolderService } from "./folder.service.js";

@ApiTags("folders")
@Auth(AuthMode.ANY)
@Controller({ version: "1", path: "folders" })
export class FolderController {
  constructor(private readonly folderService: FolderService) {}

  @Get()
  findAll(@Query() query: FolderListQueryDto, @CurrentActor() actor: Actor) {
    return this.folderService.findAll(query, actor);
  }

  @Get(":id")
  findOne(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentActor() actor: Actor,
  ) {
    return this.folderService.findOne(id, actor);
  }

  @Post()
  create(@Body() data: CreateFolderDto, @CurrentActor() actor: Actor) {
    return this.folderService.create(data, actor);
  }

  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() data: UpdateFolderDto,
    @CurrentActor() actor: Actor,
  ) {
    return this.folderService.update(id, data, actor);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentActor() actor: Actor) {
    return this.folderService.remove(id, actor);
  }
}
