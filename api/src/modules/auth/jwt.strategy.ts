import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { JWT_AUTH } from "../../common/guards/auth-mode.js";
import { extractJwtFromCookie } from "./auth.cookie.js";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, JWT_AUTH) {
  constructor(private readonly prisma: PrismaService) {
    super({
      // Bearer para clientes de API; cookie HttpOnly para clientes de navegador
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        extractJwtFromCookie,
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET_KEY!,
    });
  }

  async validate(payload: { sub: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user?.active) {
      return null;
    }

    return user;
  }
}
