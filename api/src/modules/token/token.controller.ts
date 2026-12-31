import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { ApiPaginatedResponse } from "../../common/decorators/api-paginated-response.decorator.js";
import { Auth } from "../../common/decorators/auth.decorator.js";
import { CurrentActor } from "../../common/decorators/current-actor.decorator.js";
import { PaginationQueryDto } from "../../common/dtos/pagination.dto.js";
import { AuthMode } from "../../common/guards/auth-mode.js";
import type { Actor } from "../../common/types/actor.js";
import {
  CreateTokenDto,
  TokenResponseDto,
  UpdateTokenDto,
} from "./token.dto.js";
import { TokenService } from "./token.service.js";

@ApiTags("tokens")
@Auth(AuthMode.ADMIN)
@Controller({ version: "1", path: "projects/:projectId/tokens" })
export class TokenController {
  constructor(private readonly tokenService: TokenService) {}

  @Post()
  create(
    @Param("projectId", ParseUUIDPipe) projectId: string,
    @Body() data: CreateTokenDto,
    @CurrentActor() actor: Actor,
  ) {
    return this.tokenService.create(projectId, data, actor);
  }

  @Get()
  @ApiPaginatedResponse(TokenResponseDto)
  findAll(
    @Param("projectId", ParseUUIDPipe) projectId: string,
    @Query() query: PaginationQueryDto,
  ) {
    return this.tokenService.findAll(projectId, query);
  }

  @Patch(":id")
  @ApiOkResponse({ type: TokenResponseDto })
  update(
    @Param("projectId", ParseUUIDPipe) projectId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() data: UpdateTokenDto,
    @CurrentActor() actor: Actor,
  ) {
    return this.tokenService.update(projectId, id, data, actor);
  }

  @Post(":id/revoke")
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: TokenResponseDto })
  revoke(
    @Param("projectId", ParseUUIDPipe) projectId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentActor() actor: Actor,
  ) {
    return this.tokenService.revoke(projectId, id, actor);
  }
}
