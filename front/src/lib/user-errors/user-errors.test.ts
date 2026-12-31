import { ApiError } from "@/clients/http-client/http-client";
import { toSaveUserError } from "./user-errors";

describe("toSaveUserError", () => {
  it("maps 409 to emailInUse", () => {
    expect(toSaveUserError(new ApiError(409, "x"))).toBe("emailInUse");
  });
  it("maps any other error to genericError", () => {
    expect(toSaveUserError(new ApiError(500, "x"))).toBe("genericError");
    expect(toSaveUserError(new Error("network"))).toBe("genericError");
  });
});
