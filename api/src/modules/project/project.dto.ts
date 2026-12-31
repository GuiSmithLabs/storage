import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import { trim } from "../../common/utils/trim.utils.js";

export const MAX_FILE_SIZE_MB = 1024;

export class CreateProjectDto {
  @ApiProperty({ maxLength: 100 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ type: String, maxLength: 500, nullable: true })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @ApiPropertyOptional({ minimum: 1, maximum: MAX_FILE_SIZE_MB, default: 10 })
  // Ao contrário de @IsOptional, rejeita null: a coluna não é nullable
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(MAX_FILE_SIZE_MB)
  maxFileSizeMb?: number;
}

// skipNullProperties: false faz o PATCH rejeitar null em campos obrigatórios
export class UpdateProjectDto extends PartialType(CreateProjectDto, {
  skipNullProperties: false,
}) {
  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  active?: boolean;
}

export class ProjectResponseDto {
  @ApiProperty({ format: "uuid" }) id: string;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) description: string | null;
  @ApiProperty() active: boolean;
  @ApiProperty() maxFileSizeMb: number;
  @ApiProperty() size: number;
  @ApiProperty({ format: "date-time" }) createdAt: Date;
  @ApiProperty({ format: "date-time" }) updatedAt: Date;
}
