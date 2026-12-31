import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { AuthGuard } from "../guards/auth.guard.js";
import {
  AUTH_MODE_KEY,
  AUTH_MODE_NAMES,
  AuthMode,
} from "../guards/auth-mode.js";

export const Auth = (mode: AuthMode) =>
  applyDecorators(
    SetMetadata(AUTH_MODE_KEY, mode),
    UseGuards(AuthGuard),
    ...AUTH_MODE_NAMES[mode].map((name) => ApiBearerAuth(name)),
  );
