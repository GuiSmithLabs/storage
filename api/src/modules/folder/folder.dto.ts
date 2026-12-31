import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsUUID, ValidateIf } from "class-validator";
import { PaginationQueryDto } from "../../common/dtos/pagination.dto.js";
import { IsEntryName } from "../../common/utils/name.utils.js";

export class FolderListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ format: "uuid", description: "Required for users" })
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional({ format: "uuid", description: "Omit for the root" })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}

export class CreateFolderDto {
  @ApiPropertyOptional({ format: "uuid", description: "Required for users" })
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional({ format: "uuid", nullable: true })
  @IsOptional()
  @IsUUID()
  parentId?: string | null;

  @ApiProperty()
  @IsEntryName()
  name: string;
}

export class UpdateFolderDto {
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
  parentId?: string | null;
}
