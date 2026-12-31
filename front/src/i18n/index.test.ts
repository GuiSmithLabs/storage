import { isLanguage, otherLanguage, resolveLanguage } from "./index";

describe("resolveLanguage", () => {
  it("prefers the stored language over the browser", () => {
    expect(resolveLanguage("en-US", "pt-BR")).toBe("en-US");
    expect(resolveLanguage("pt-BR", "en-GB")).toBe("pt-BR");
  });
  it("ignores an invalid stored value and falls back to the browser", () => {
    expect(resolveLanguage("fr", "en-GB")).toBe("en-US");
    expect(resolveLanguage(null, "pt-PT")).toBe("pt-BR");
  });
});

describe("otherLanguage", () => {
  it("toggles between the two languages", () => {
    expect(otherLanguage("pt-BR")).toBe("en-US");
    expect(otherLanguage("en-US")).toBe("pt-BR");
  });
});

describe("isLanguage", () => {
  it("accepts only supported languages", () => {
    expect(isLanguage("pt-BR")).toBe(true);
    expect(isLanguage("en-US")).toBe(true);
    expect(isLanguage("fr")).toBe(false);
    expect(isLanguage(null)).toBe(false);
    expect(isLanguage(undefined)).toBe(false);
  });
});
