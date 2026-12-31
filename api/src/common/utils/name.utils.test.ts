import { NAME_PATTERN } from "./name.utils.js";

describe("NAME_PATTERN", () => {
  it.each(["foto.png", "relatório (2).pdf", ".env", "a..b"])(
    "accepts %s",
    (name) => {
      expect(NAME_PATTERN.test(name)).toBe(true);
    },
  );

  it.each(["", ".", "..", "a/b", "a\\b", "a\nb"])("rejects %j", (name) => {
    expect(NAME_PATTERN.test(name)).toBe(false);
  });
});
