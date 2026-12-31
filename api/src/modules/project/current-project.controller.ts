import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { Auth } from "../../common/decorators/auth.decorator.js";
import { CurrentActor } from "../../common/decorators/current-actor.decorator.js";
import { AuthMode } from "../../common/guards/auth-mode.js";
import type { Actor } from "../../common/types/actor.js";
import { ProjectResponseDto } from "./project.dto.js";
import { ProjectService } from "./project.service.js";

// Só token: a aplicação confere a que aplicação o token dela pertence
@ApiTags("projects")
@Auth(AuthMode.PROJECT)
@Controller({ version: "1", path: "projects/current" })
export class CurrentProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  @ApiOkResponse({ type: ProjectResponseDto })
  find(@CurrentActor() actor: Actor) {
    return this.projectService.findOne(actor.projectId!);
  }
}
