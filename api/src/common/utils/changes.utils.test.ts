import { diffChanges } from "./changes.utils.js";

describe("diffChanges", () => {
  it("lists only the listed fields that really changed", () => {
    const changes = diffChanges(
      { name: "a", active: true, description: "x", secret: "s" },
      { name: "a", active: false, description: null, secret: "t" },
      ["name", "active", "description"],
    );
    expect(changes).toEqual({
      active: { from: true, to: false },
      description: { from: "x", to: null },
    });
  });
});
