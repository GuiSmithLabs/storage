import "reflect-metadata";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { CreateUserDTO, UpdateUserDTO } from "./user.dto.js";

const base = {
  name: "Some Name",
  email: "a@example.test",
  password: "secret1",
};

const errorsOf = async <T extends object>(
  cls: new () => T,
  plain: Record<string, unknown>,
) => (await validate(plainToInstance(cls, plain))).map((e) => e.property);

describe("user DTO language validation", () => {
  it.each(["pt-BR", "en-US"])("accepts %s on create", async (language) => {
    expect(await errorsOf(CreateUserDTO, { ...base, language })).toEqual([]);
  });

  it("accepts a missing language on create (database default applies)", async () => {
    expect(await errorsOf(CreateUserDTO, base)).toEqual([]);
  });

  it.each([
    ["unsupported value", "fr-FR"],
    ["null", null],
    ["empty string", ""],
  ])("rejects %s on create", async (_label, language) => {
    expect(await errorsOf(CreateUserDTO, { ...base, language })).toContain(
      "language",
    );
  });

  it("accepts a language-only update", async () => {
    expect(await errorsOf(UpdateUserDTO, { language: "en-US" })).toEqual([]);
  });

  it("rejects null language on update (the column is NOT NULL)", async () => {
    expect(await errorsOf(UpdateUserDTO, { language: null })).toContain(
      "language",
    );
  });
});
