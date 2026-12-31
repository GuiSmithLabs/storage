import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { CreateFolderDto, UpdateFolderDto } from "./folder.dto.js";

const errorsOf = async (dto: new () => object, body: object) =>
  (await validate(plainToInstance(dto, body))).map((error) => error.property);

describe("folder DTOs", () => {
  it("requires a safe name, trimmed", async () => {
    expect(plainToInstance(CreateFolderDto, { name: " fotos " }).name).toBe(
      "fotos",
    );
    for (const name of [
      "a/b",
      ".",
      "..",
      "a\\b",
      "a\nb",
      "a".repeat(256),
      "  ",
    ]) {
      expect(await errorsOf(CreateFolderDto, { name })).toContain("name");
    }
  });

  it("accepts null as the root and rejects a null name", async () => {
    expect(
      await errorsOf(CreateFolderDto, { name: "a", parentId: null }),
    ).toEqual([]);
    expect(await errorsOf(UpdateFolderDto, { parentId: null })).toEqual([]);
    expect(await errorsOf(UpdateFolderDto, { name: null })).toEqual(["name"]);
  });
});
