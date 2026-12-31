import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

export class PaginationQueryDto {
  @ApiPropertyOptional({ minimum: 1, default: DEFAULT_PAGE })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = DEFAULT_PAGE;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: MAX_PAGE_SIZE,
    default: DEFAULT_PAGE_SIZE,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  size: number = DEFAULT_PAGE_SIZE;
}

export class PaginationMetaDto {
  @ApiProperty() total: number;
  @ApiProperty() lastPage: number;
  @ApiProperty() currentPage: number;
  @ApiProperty() totalPerPage: number;
  @ApiProperty({ type: Number, nullable: true }) prevPage: number | null;
  @ApiProperty({ type: Number, nullable: true }) nextPage: number | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMetaDto;
}
