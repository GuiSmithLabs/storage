import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PassportModule } from "@nestjs/passport";
import { envValidationSchema } from "./config/env.validation.js";
import { PrismaModule } from "./database/prisma.module.js";
import { AuditModule } from "./modules/audit/audit.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { JwtStrategy } from "./modules/auth/jwt.strategy.js";
import { ProjectTokenStrategy } from "./modules/auth/project-token.strategy.js";
import { BootstrapModule } from "./modules/bootstrap/bootstrap.module.js";
import { HealthModule } from "./modules/health/health.module.js";
import { UserModule } from "./modules/user/user.module.js";
import { ProjectModule } from "./modules/project/project.module.js";
import { TokenModule } from "./modules/token/token.module.js";
import { FolderModule } from "./modules/folder/folder.module.js";
import { FileModule } from "./modules/file/file.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      expandVariables: true,
      validationSchema: envValidationSchema,
    }),
    PassportModule,
    PrismaModule,
    AuditModule,
    HealthModule,
    AuthModule,
    UserModule,
    ProjectModule,
    TokenModule,
    FolderModule,
    FileModule,
    BootstrapModule,
  ],
  providers: [JwtStrategy, ProjectTokenStrategy],
})
export class AppModule {}
