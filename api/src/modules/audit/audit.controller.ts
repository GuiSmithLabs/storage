import { Controller, Get, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Auth } from "../../common/decorators/auth.decorator.js";
import { AuthMode } from "../../common/guards/auth-mode.js";
import { AuditLogQueryDto } from "./audit.dto.js";
import { AuditService } from "./audit.service.js";

@ApiTags("audit-logs")
@Auth(AuthMode.ADMIN)
@Controller({ version: "1", path: "audit-logs" })
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  findAll(@Query() query: AuditLogQueryDto) {
    return this.auditService.findAll(query);
  }
}
