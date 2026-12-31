import type { Request } from "express";
import {
  AUTH_COOKIE_NAME,
  authCookieOptions,
  clearAuthCookieOptions,
  extractJwtFromCookie,
} from "./auth.cookie.js";

const reqWith = (cookie?: string) =>
  ({ headers: cookie === undefined ? {} : { cookie } }) as Request;

describe("extractJwtFromCookie", () => {
  it("reads the token among other cookies", () => {
    expect(
      extractJwtFromCookie(
        reqWith(`a=1; ${AUTH_COOKIE_NAME}=abc.def.ghi; b=2`),
      ),
    ).toBe("abc.def.ghi");
  });

  it('decodes URI-encoded values and keeps "=" inside the value', () => {
    expect(extractJwtFromCookie(reqWith(`${AUTH_COOKIE_NAME}=a%20b=c`))).toBe(
      "a b=c",
    );
  });

  it("returns null when the header or the cookie is missing or empty", () => {
    expect(extractJwtFromCookie(reqWith())).toBeNull();
    expect(extractJwtFromCookie(reqWith("other=1"))).toBeNull();
    expect(extractJwtFromCookie(reqWith(`${AUTH_COOKIE_NAME}=`))).toBeNull();
  });

  it("treats a malformed encoded value as absent instead of throwing", () => {
    expect(
      extractJwtFromCookie(reqWith(`${AUTH_COOKIE_NAME}=%E0%A4%A`)),
    ).toBeNull();
  });
});

describe("auth cookie options", () => {
  it("is HttpOnly, lax and scoped to the whole site", () => {
    expect(authCookieOptions()).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    expect(authCookieOptions().maxAge).toBe(8 * 60 * 60 * 1000);
  });

  it("clearing options carry no maxAge", () => {
    expect(clearAuthCookieOptions()).not.toHaveProperty("maxAge");
  });
});
