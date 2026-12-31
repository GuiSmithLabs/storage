import { ApiError } from "@/clients/http-client/http-client";
import { fileErrorKey, type ExplorerAction } from "./file-errors";

describe("fileErrorKey", () => {
  it.each<[ExplorerAction, number, string]>([
    ["delete", 409, "notEmpty"],
    ["create", 409, "nameInUse"],
    ["upload", 413, "tooLarge"],
    ["move", 404, "gone"],
    ["upload", 500, "uploadFailed"],
    ["rename", 500, "actionFailed"],
  ])("explains %s failing with %i", (action, status, key) => {
    expect(fileErrorKey(action, new ApiError(status, ""))).toBe(`explorer.errors.${key}`);
  });

  it("handles an unexpected error", () => {
    expect(fileErrorKey("move", new Error())).toBe("explorer.errors.actionFailed");
  });
});
