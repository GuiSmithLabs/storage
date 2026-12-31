import { jest } from "@jest/globals";
import { Reflector } from "@nestjs/core";
import { AuthGuard } from "./auth.guard.js";
import { AuthMode } from "./auth-mode.js";

describe("AuthGuard", () => {
  const context = { getHandler: () => null, getClass: () => null } as any;

  it.each([
    [AuthMode.ANY, AuthMode.ANY],
    [undefined, AuthMode.ADMIN],
  ])("delegates mode %s to %s", async (declared, used) => {
    const reflector = {
      getAllAndOverride: () => declared,
    } as unknown as Reflector;
    const guard = new AuthGuard(reflector);
    const canActivate = jest.fn(async () => true);
    (guard as any).delegates[used] = { canActivate };

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(canActivate).toHaveBeenCalledWith(context);
  });
});
