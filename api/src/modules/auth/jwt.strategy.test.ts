import { jest } from "@jest/globals";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../database/prisma.service.js";
import { JwtStrategy } from "./jwt.strategy.js";

describe("JwtStrategy.validate", () => {
  const findUnique = jest.fn<(args: any) => Promise<any>>();
  let strategy: JwtStrategy;

  beforeAll(async () => {
    process.env.JWT_SECRET_KEY = "test-only-secret";
    const moduleRef = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        { provide: PrismaService, useValue: { user: { findUnique } } },
      ],
    }).compile();
    strategy = moduleRef.get(JwtStrategy);
  });

  it.each([
    ["unknown", null],
    ["inactive", { id: "u", active: false }],
  ])("rejects an %s user", async (_label, user) => {
    findUnique.mockResolvedValueOnce(user);
    await expect(strategy.validate({ sub: "u" })).resolves.toBeNull();
  });

  it("returns an active user", async () => {
    findUnique.mockResolvedValueOnce({ id: "u", active: true });
    await expect(strategy.validate({ sub: "u" })).resolves.toMatchObject({
      id: "u",
    });
  });
});
