import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseUUIDPipe,
  Query,
} from "@nestjs/common";
import { UserService } from "./user.service.js";
import { CreateUserDTO, UpdateUserDTO, UserListItemDTO } from "./user.dto.js";
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { ApiPaginatedResponse } from "../../common/decorators/api-paginated-response.decorator.js";
import { PaginationQueryDto } from "../../common/dtos/pagination.dto.js";
import { Auth } from "../../common/decorators/auth.decorator.js";
import { AuthMode } from "../../common/guards/auth-mode.js";
import { CurrentActor } from "../../common/decorators/current-actor.decorator.js";
import type { Actor } from "../../common/types/actor.js";

@ApiTags("users")
@Auth(AuthMode.ADMIN)
@Controller({ version: "1", path: "users" })
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDTO, @CurrentActor() actor: Actor) {
    return this.userService.create(createUserDto, actor);
  }

  @Get()
  @ApiPaginatedResponse(UserListItemDTO)
  findAll(@Query() query: PaginationQueryDto) {
    return this.userService.findAll(query);
  }

  @Get(":id")
  @ApiOkResponse({ type: UserListItemDTO })
  @ApiNotFoundResponse()
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.userService.findOne(id);
  }

  @Patch(":id")
  @ApiOkResponse({ type: UserListItemDTO })
  @ApiNotFoundResponse()
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() data: UpdateUserDTO,
    @CurrentActor() actor: Actor,
  ) {
    return this.userService.update(id, data, actor);
  }
}
