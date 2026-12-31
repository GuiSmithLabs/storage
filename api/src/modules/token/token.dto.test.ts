import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { CreateTokenDto, UpdateTokenDto } from "./token.dto.js";

const errorsOf = async (dto: new () => object, body: object) =>
  (await validate(plainToInstance(dto, body))).map((error) => error.property);

describe("token DTOs", () => {
  it("requires a name up to 100 characters, trimmed", async () => {
    expect(plainToInstance(CreateTokenDto, { name: " k " }).name).toBe("k");
    expect(await errorsOf(CreateTokenDto, { name: "  " })).toEqual(["name"]);
    expect(await errorsOf(CreateTokenDto, { name: "a".repeat(101) })).toEqual([
      "name",
    ]);
  });

  it("rejects null on update", async () => {
    const invalid = await errorsOf(UpdateTokenDto, {
      name: null,
      active: null,
    });
    expect(invalid.sort()).toEqual(["active", "name"]);
  });
});
