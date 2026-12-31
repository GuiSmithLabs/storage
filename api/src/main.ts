import { ValidationPipe, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module.js";
import { JWT_AUTH, PROJECT_TOKEN_AUTH } from "./common/guards/auth-mode.js";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Os totais de tamanho são BigInt no banco, que o JSON não sabe escrever sozinho
  app.set("json replacer", (_key: string, value: unknown) =>
    typeof value === "bigint" ? Number(value) : value,
  );

  app.enableVersioning({ type: VersioningType.URI });
  app.enableShutdownHooks();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Storage API")
    .setVersion("1")
    .addBearerAuth(
      { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      JWT_AUTH,
    )
    .addBearerAuth({ type: "http", scheme: "bearer" }, PROJECT_TOKEN_AUTH)
    .build();
  SwaggerModule.setup("docs", app, () =>
    SwaggerModule.createDocument(app, swaggerConfig),
  );

  await app.listen(app.get(ConfigService).getOrThrow<number>("PORT"));
}
await bootstrap();
