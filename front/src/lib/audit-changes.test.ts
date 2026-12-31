import { toChangeLines } from "./audit-changes";

describe("toChangeLines", () => {
  it("turns the changes object into lines", () => {
    expect(
      toChangeLines({ active: { from: true, to: false }, name: { from: null, to: "A" } }),
    ).toEqual([
      { field: "active", from: "true", to: "false" },
      { field: "name", from: "-", to: "A" },
    ]);
    expect(toChangeLines(null)).toEqual([]);
    expect(toChangeLines({ a: { from: true, to: false } }, (v) => v.toUpperCase())).toEqual([
      { field: "a", from: "TRUE", to: "FALSE" },
    ]);
  });
});
