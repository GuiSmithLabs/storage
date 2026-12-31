import { applyDecorators, Type } from "@nestjs/common";
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from "@nestjs/swagger";
import { PaginationMetaDto } from "../dtos/pagination.dto.js";

export const ApiPaginatedResponse = <T extends Type<unknown>>(dto: T) =>
  applyDecorators(
    ApiExtraModels(dto, PaginationMetaDto),
    ApiOkResponse({
      schema: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: getSchemaPath(dto) } },
          meta: { $ref: getSchemaPath(PaginationMetaDto) },
        },
      },
    }),
  );
