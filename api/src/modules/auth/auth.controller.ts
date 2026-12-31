import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service.js";
import { LoginDTO, LoginResponseDTO, MeResponseDTO } from "../auth/auth.dto.js";
import { ApiTags } from "@nestjs/swagger";
import { Auth } from "../../common/decorators/auth.decorator.js";
import { AuthMode } from "../../common/guards/auth-mode.js";
import {
  AUTH_COOKIE_NAME,
  authCookieOptions,
  clearAuthCookieOptions,
} from "./auth.cookie.js";

@ApiTags("authentication")
@Controller({ version: "1", path: "auth" })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Devolve o token no corpo (clientes de API) e também o grava em cookie HttpOnly (navegadores)
  @Post("login")
  async login(
    @Body() data: LoginDTO,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponseDTO> {
    const result = await this.authService.login(data);
    res.cookie(AUTH_COOKIE_NAME, result.token, authCookieOptions());
    return result;
  }

  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(AUTH_COOKIE_NAME, clearAuthCookieOptions());
  }

  @Get("me")
  @Auth(AuthMode.ADMIN)
  me(@Req() req: Request & { user: MeResponseDTO }): MeResponseDTO {
    const { id, name, email, language } = req.user;
    return { id, name, email, language };
  }
}
