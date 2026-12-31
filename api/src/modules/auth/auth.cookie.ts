import type { CookieOptions, Request } from "express";

export const AUTH_COOKIE_NAME = "storage_token";

// Deve acompanhar o expiresIn do JwtModule (auth.module.ts)
const AUTH_COOKIE_MAX_AGE_MS = 8 * 60 * 60 * 1000;

const baseOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

export const authCookieOptions = (): CookieOptions => ({
  ...baseOptions(),
  maxAge: AUTH_COOKIE_MAX_AGE_MS,
});

export const clearAuthCookieOptions = (): CookieOptions => baseOptions();

// Lê o cookie direto do header para não depender do cookie-parser
export const extractJwtFromCookie = (req: Request): string | null => {
  const header = req.headers?.cookie;
  if (!header) return null;

  for (const part of header.split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === AUTH_COOKIE_NAME) {
      try {
        return decodeURIComponent(value.join("=")) || null;
      } catch {
        // Valor malformado vindo do cliente: trata como ausente (401), nunca como erro 500
        return null;
      }
    }
  }
  return null;
};
