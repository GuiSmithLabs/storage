import { jest } from "@jest/globals";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../database/prisma.service.js";
import { hashToken } from "../token/token.utils.js";
import { ProjectTokenStrategy } from "./project-token.strategy.js";

const token = {
  id: "t",
  name: "kanban",
  projectId: "p",
  active: true,
  revokedAt: null as Date | null,
  updatedAt: new Date("2026-01-01T00:00:00Z"),
  project: { active: true },
};

describe("ProjectTokenStrategy.validate", () => {
  const findUnique = jest.fn<(args: any) => Promise<any>>();
  const update = jest.fn<(args: any) => Promise<any>>();
  let strategy: ProjectTokenStrategy;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectTokenStrategy,
        { provide: PrismaService, useValue: { token: { findUnique, update } } },
      ],
    }).compile();
    strategy = moduleRef.get(ProjectTokenStrategy);
  });

  beforeEach(() => update.mockReset());

  it("accepts a valid token, looked up by hash, and records the use", async () => {
    findUnique.mockResolvedValueOnce(token);

    await expect(strategy.validate("raw")).resolves.toEqual({
      id: "t",
      name: "kanban",
      projectId: "p",
    });
    expect(findUnique.mock.calls[0][0].where).toEqual({
      tokenHash: hashToken("raw"),
    });
    expect(update.mock.calls[0][0].data.updatedAt).toBe(token.updatedAt);
  });

  it.each([
    ["unknown", null],
    ["inactive", { ...token, active: false }],
    ["revoked", { ...token, revokedAt: new Date() }],
    ["from an inactive application", { ...token, project: { active: false } }],
  ])("refuses a token that is %s", async (_label, found) => {
    findUnique.mockResolvedValueOnce(found);

    await expect(strategy.validate("raw")).resolves.toBeNull();
    expect(update).not.toHaveBeenCalled();
  });

  describe("authenticate", () => {
    const run = (authorization?: string) => {
      const outcome = { fail: jest.fn(), success: jest.fn(), error: jest.fn() };
      // Como o passport faz: um objeto derivado da estratégia recebe os retornos
      const attempt = Object.assign(Object.create(strategy), outcome);
      return new Promise<typeof outcome>((resolve) => {
        attempt.authenticate({ headers: { authorization } } as any);
        setImmediate(() => resolve(outcome));
      });
    };

    it("answers 401 without a bearer token", async () => {
      const outcome = await run();
      expect(outcome.fail).toHaveBeenCalledWith(401);
      expect(findUnique).not.toHaveBeenCalledWith(undefined);
    });

    it("answers 401 for an unknown token", async () => {
      findUnique.mockResolvedValueOnce(null);
      expect((await run("Bearer nope")).fail).toHaveBeenCalledWith(401);
    });

    it("succeeds for a valid token", async () => {
      findUnique.mockResolvedValueOnce(token);
      const outcome = await run("Bearer raw");
      expect(outcome.success).toHaveBeenCalledWith({
        id: "t",
        name: "kanban",
        projectId: "p",
      });
    });

    it("propagates a lookup error instead of accepting", async () => {
      const failure = new Error("database down");
      findUnique.mockRejectedValueOnce(failure);
      const outcome = await run("Bearer raw");
      expect(outcome.error).toHaveBeenCalledWith(failure);
      expect(outcome.success).not.toHaveBeenCalled();
    });
  });
});
