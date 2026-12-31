import { ApiError } from "@/clients/http-client/http-client";
import { toLoadFailure } from "./load-failure";

describe("toLoadFailure", () => {
  it("maps 404 to notFound", () => {
    expect(toLoadFailure(new ApiError(404, "x"))).toBe("notFound");
  });
  it("maps any other error to failed", () => {
    expect(toLoadFailure(new ApiError(500, "x"))).toBe("failed");
    expect(toLoadFailure(new Error("network"))).toBe("failed");
  });
});
