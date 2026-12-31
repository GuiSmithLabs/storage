import { BadRequestException, NotFoundException } from "@nestjs/common";
import type { Actor } from "../types/actor.js";

// Com token a aplicação vem dele, e nada de outra existe; o usuário do painel precisa informá-la
export function scopeProject(actor: Actor, requested?: string): string {
  if (actor.projectId) {
    if (requested && requested !== actor.projectId)
      throw new NotFoundException();
    return actor.projectId;
  }
  if (!requested) throw new BadRequestException("projectId is required");
  return requested;
}
