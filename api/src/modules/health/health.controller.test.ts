import { jest } from "@jest/globals";
import { ServiceUnavailableException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../database/prisma.service.js";
import { HealthController } from "./health.controller.js";

describe("HealthController", () => {
  const $queryRaw = jest.fn<(...args: any[]) => Promise<unknown>>();
  let controller: HealthController;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: PrismaService, useValue: { $queryRaw } }],
    }).compile();
    controller = moduleRef.get(HealthController);
  });

  it("answers ok when the database responds", async () => {
    $queryRaw.mockResolvedValueOnce([]);
    await expect(controller.check()).resolves.toMatchObject({ status: "ok" });
  });

  it("answers 503 when the database is down", async () => {
    $queryRaw.mockRejectedValueOnce(new Error("down"));
    await expect(controller.check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
