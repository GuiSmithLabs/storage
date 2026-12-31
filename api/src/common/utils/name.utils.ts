import { applyDecorators } from "@nestjs/common";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, Matches, MaxLength } from "class-validator";
import { trim } from "./trim.utils.js";

// Sem barras nem caracteres de controle, e nunca "." ou ".."
// eslint-disable-next-line no-control-regex
export const NAME_PATTERN = /^(?!\.{1,2}$)[^/\\\u0000-\u001f\u007f]+$/;

export const IsEntryName = () =>
  applyDecorators(
    Transform(trim),
    IsString(),
    IsNotEmpty(),
    MaxLength(255),
    Matches(NAME_PATTERN),
  );
