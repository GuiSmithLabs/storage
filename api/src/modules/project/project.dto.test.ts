import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { CreateProjectDto, UpdateProjectDto } from "./project.dto.js";

const errorsOf = async (dto: new () => object, body: object) =>
  (await validate(plainToInstance(dto, body))).map((error) => error.property);

describe("project DTOs", () => {
  it("trims the name and rejects a blank one", async () => {
    expect(plainToInstance(CreateProjectDto, { name: " K " }).name).toBe("K");
    expect(await errorsOf(CreateProjectDto, { name: "   " })).toEqual(["name"]);
  });

  it.each([0, 1025, 1.5, null])(
    "rejects %s as maximum file size",
    async (maxFileSizeMb) => {
      expect(
        await errorsOf(CreateProjectDto, { name: "K", maxFileSizeMb }),
      ).toEqual(["maxFileSizeMb"]);
    },
  );

  it("rejects null in required fields on update, but clears the description", async () => {
    const invalid = await errorsOf(UpdateProjectDto, {
      name: null,
      active: null,
    });
    expect(invalid.sort()).toEqual(["active", "name"]);
    expect(await errorsOf(UpdateProjectDto, { description: null })).toEqual([]);
  });
});
