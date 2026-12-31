import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Actor } from "../types/actor.js";

// O que cada estratégia de autenticação deixa em request.user
type Principal = { id: string; name: string; projectId?: string };

// Só o principal de um token tem projectId
export const actorFromRequest = ({ user }: { user: Principal }): Actor =>
  user.projectId
    ? { type: "TOKEN", id: user.id, name: user.name, projectId: user.projectId }
    : { type: "USER", id: user.id, name: user.name };

export const CurrentActor = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    actorFromRequest(context.switchToHttp().getRequest()),
);
