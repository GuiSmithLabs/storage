import { lowercaseEmail } from "./email.utils.js";

describe("lowercaseEmail", () => {
  it("trims and lowercases strings and leaves the rest", () => {
    expect(lowercaseEmail({ value: " A@X.com " })).toBe("a@x.com");
    expect(lowercaseEmail({ value: 1 })).toBe(1);
  });
});
