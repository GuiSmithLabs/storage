import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import type { Request } from "express";
import { ExtractJwt } from "passport-jwt";
import { Strategy } from "passport-strategy";
import { PROJECT_TOKEN_AUTH } from "../../common/guards/auth-mode.js";
import { PrismaService } from "../../database/prisma.service.js";
import { hashToken } from "../token/token.utils.js";

type VerifyCallback = (error: Error | null, user?: object | false) => void;

// O passport não traz estratégia para bearer opaco: esta extrai o token e delega a validação
class BearerTokenStrategy extends Strategy {
  constructor(
    private readonly verify: (token: string, done: VerifyCallback) => void,
  ) {
    super();
  }

  authenticate(req: Request) {
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    if (!token) return this.fail(401);

    this.verify(token, (error, user) => {
      if (error) return this.error(error);
      if (!user) return this.fail(401);
      this.success(user);
    });
  }
}

@Injectable()
export class ProjectTokenStrategy extends PassportStrategy(
  BearerTokenStrategy,
  PROJECT_TOKEN_AUTH,
) {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async validate(value: string) {
    const token = await this.prisma.token.findUnique({
      where: { tokenHash: hashToken(value) },
      include: { project: { select: { active: true } } },
    });

    if (!token?.active || token.revokedAt || !token.project.active) {
      return null;
    }

    // Registrar o uso não é editar o token
    await this.prisma.token.update({
      where: { id: token.id },
      data: { lastUsedAt: new Date(), updatedAt: token.updatedAt },
    });

    return { id: token.id, name: token.name, projectId: token.projectId };
  }
}
