import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Actor } from "../types/actor.js";

export const actorFromRequest = (request: {
  user: { id: string; name: string };
}): Actor => ({
  type: "USER",
  id: request.user.id,
  name: request.user.name,
});

export const CurrentActor = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    actorFromRequest(context.switchToHttp().getRequest()),
);
