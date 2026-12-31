import { ApiProperty, PartialType } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { lowercaseEmail } from "../../common/utils/email.utils.js";
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from "class-validator";

export const USER_LANGUAGES = ["pt-BR", "en-US"] as const;
export type UserLanguage = (typeof USER_LANGUAGES)[number];

export class CreateUserDTO {
  @ApiProperty({ description: "User name" })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(255)
  name: string;

  @ApiProperty({ description: "User email" })
  @Transform(lowercaseEmail)
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ description: "User password" })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  // bcrypt ignora o que passa de 72 bytes
  @MaxLength(72)
  password: string;

  @ApiProperty({
    description: "Interface language",
    enum: USER_LANGUAGES,
    default: "pt-BR",
    required: false,
  })
  // Só ignora quando ausente: null deve falhar (a coluna é NOT NULL)
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(USER_LANGUAGES)
  language?: UserLanguage;
}

export class UpdateUserDTO extends PartialType(CreateUserDTO, {
  skipNullProperties: false,
}) {
  @ApiProperty({ description: "User active status", required: false })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  active?: boolean;
}

export class UserListItemDTO {
  @ApiProperty({ description: "User ID" })
  id: string;

  @ApiProperty({ description: "User active status" })
  active: boolean;

  @ApiProperty({ description: "User name" })
  name: string;

  @ApiProperty({ description: "User's email" })
  email: string;

  @ApiProperty({ description: "User's creation date", format: "date-time" })
  createdAt: Date;

  @ApiProperty({ description: "User's last update date", format: "date-time" })
  updatedAt: Date;

  @ApiProperty({
    description: "User last logged in date",
    format: "date-time",
    type: Date,
  })
  lastLoggedAt: Date | null;

  @ApiProperty({ description: "Interface language", enum: USER_LANGUAGES })
  language: string;
}
