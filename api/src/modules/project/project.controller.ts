import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { ApiPaginatedResponse } from "../../common/decorators/api-paginated-response.decorator.js";
import { Auth } from "../../common/decorators/auth.decorator.js";
import { CurrentActor } from "../../common/decorators/current-actor.decorator.js";
import { PaginationQueryDto } from "../../common/dtos/pagination.dto.js";
import { AuthMode } from "../../common/guards/auth-mode.js";
import type { Actor } from "../../common/types/actor.js";
import {
  CreateProjectDto,
  ProjectResponseDto,
  UpdateProjectDto,
} from "./project.dto.js";
import { ProjectService } from "./project.service.js";

// Sem rota de exclusão: uma aplicação é desativada
@ApiTags("projects")
@Auth(AuthMode.ADMIN)
@Controller({ version: "1", path: "projects" })
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  create(@Body() data: CreateProjectDto, @CurrentActor() actor: Actor) {
    return this.projectService.create(data, actor);
  }

  @Get()
  @ApiPaginatedResponse(ProjectResponseDto)
  findAll(@Query() query: PaginationQueryDto) {
    return this.projectService.findAll(query);
  }

  @Get(":id")
  @ApiOkResponse({ type: ProjectResponseDto })
  @ApiNotFoundResponse()
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.projectService.findOne(id);
  }

  @Patch(":id")
  @ApiOkResponse({ type: ProjectResponseDto })
  @ApiNotFoundResponse()
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() data: UpdateProjectDto,
    @CurrentActor() actor: Actor,
  ) {
    return this.projectService.update(id, data, actor);
  }
}
