import {
  Controller,
  Get,
  Logger,
  ServiceUnavailableException,
} from "@nestjs/common";
import {
  ApiOkResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
} from "@nestjs/swagger";
import { PrismaService } from "../../database/prisma.service.js";

@ApiTags("health")
@Controller("health")
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse()
  @ApiServiceUnavailableResponse()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      // Erros do Prisma trazem o motivo em code/meta (ex.: DatabaseNotReachable); message costuma vir vazia,
      // mas erros fora do Prisma (ex.: timeout do pool) só trazem message
      const { name, message, code, meta } = error as {
        name?: string;
        message?: string;
        code?: string;
        meta?: unknown;
      };
      this.logger.error(
        `Database health check failed: ${JSON.stringify({ name, message, code, meta })}`,
      );
      throw new ServiceUnavailableException({
        status: "error",
        database: "down",
      });
    }

    return { status: "ok", timestamp: new Date().toISOString() };
  }
}
