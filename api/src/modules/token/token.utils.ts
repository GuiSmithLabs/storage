import { createHash, randomBytes } from "node:crypto";

export const generateToken = () => randomBytes(32).toString("base64url");

// Só o hash vai para o banco; o valor é exibido uma única vez
export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");
