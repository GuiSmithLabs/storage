import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { UpdateFileDto, UploadFileDto } from "./file.dto.js";

const errorsOf = async (dto: new () => object, body: object) =>
  (await validate(plainToInstance(dto, body))).map((error) => error.property);

describe("file DTOs", () => {
  it("treats an empty folder field as the root on upload", async () => {
    expect(
      plainToInstance(UploadFileDto, { folderId: "" }).folderId,
    ).toBeUndefined();
    expect(await errorsOf(UploadFileDto, { folderId: "" })).toEqual([]);
    expect(
      await errorsOf(UploadFileDto, { folderId: "x", projectId: "y" }),
    ).toHaveLength(2);
  });

  it("validates the new name and accepts null as the root", async () => {
    expect(plainToInstance(UpdateFileDto, { name: " a.png " }).name).toBe(
      "a.png",
    );
    for (const name of ["a/b", "..", "a\\b", "a\u0000", " ", null]) {
      expect(await errorsOf(UpdateFileDto, { name })).toEqual(["name"]);
    }
    expect(await errorsOf(UpdateFileDto, { folderId: null })).toEqual([]);
  });
});
