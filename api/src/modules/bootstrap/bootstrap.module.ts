import { Module } from "@nestjs/common";
import { BootstrapService } from "./bootstrap-assert-admin-user.service.js";
import { UserService } from "../user/user.service.js";
import { ConfigService } from "@nestjs/config";

@Module({
  providers: [BootstrapService, UserService, ConfigService],
})
export class BootstrapModule {}
