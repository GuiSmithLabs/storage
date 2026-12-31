import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsOptional, IsUUID, ValidateIf } from "class-validator";
import { PaginationQueryDto } from "../../common/dtos/pagination.dto.js";
import { IsEntryName } from "../../common/utils/name.utils.js";

export class FileListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ format: "uuid", description: "Required for users" })
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional({ format: "uuid", description: "Omit for the root" })
  @IsOptional()
  @IsUUID()
  folderId?: string;
}

// Campos de texto do multipart, junto do campo `file`
export class UploadFileDto {
  @ApiPropertyOptional({ format: "uuid", description: "Required for users" })
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional({ format: "uuid", description: "Omit for the root" })
  // Campo vazio no formulário significa raiz
  @Transform(({ value }) => (value === "" ? undefined : value))
  @IsOptional()
  @IsUUID()
  folderId?: string;
}

export class UpdateFileDto {
  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsEntryName()
  name?: string;

  @ApiPropertyOptional({
    format: "uuid",
    nullable: true,
    description: "null moves to the root",
  })
  @IsOptional()
  @IsUUID()
  folderId?: string | null;
}
