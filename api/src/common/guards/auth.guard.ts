import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard as PassportAuthGuard } from "@nestjs/passport";
import { AUTH_MODE_KEY, AUTH_MODE_NAMES, AuthMode } from "./auth-mode.js";

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly delegates: Record<AuthMode, CanActivate> = {
    [AuthMode.ADMIN]: new (PassportAuthGuard(
      AUTH_MODE_NAMES[AuthMode.ADMIN],
    ))(),
    [AuthMode.PROJECT]: new (PassportAuthGuard(
      AUTH_MODE_NAMES[AuthMode.PROJECT],
    ))(),
    [AuthMode.ANY]: new (PassportAuthGuard(AUTH_MODE_NAMES[AuthMode.ANY]))(),
  };

  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Routes without an explicit mode stay admin-only
    const mode =
      this.reflector.getAllAndOverride<AuthMode>(AUTH_MODE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? AuthMode.ADMIN;

    return (await this.delegates[mode].canActivate(context)) as boolean;
  }
}
