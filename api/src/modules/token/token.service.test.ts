import { jest } from "@jest/globals";
import { ConflictException, NotFoundException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../database/prisma.service.js";
import { AuditService } from "../audit/audit.service.js";
import { TokenService } from "./token.service.js";
import { hashToken } from "./token.utils.js";

const ACTOR = { type: "USER", id: "u", name: "Admin" } as const;
const stored = {
  id: "t",
  projectId: "p",
  name: "kanban",
  active: true,
  revokedAt: null,
};

describe("TokenService", () => {
  const fn = () => jest.fn<(args: any) => Promise<any>>();
  const tx = {
    project: { findUnique: fn() },
    token: {
      create: fn(),
      findFirst: fn(),
      update: fn(),
      findMany: fn(),
      count: fn(),
    },
  };
  const record = jest.fn<(...args: any[]) => Promise<void>>();
  let service: TokenService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        TokenService,
        {
          provide: PrismaService,
          useValue: {
            ...tx,
            $transaction: (run: (t: typeof tx) => unknown) => run(tx),
          },
        },
        { provide: AuditService, useValue: { record } },
      ],
    }).compile();
    service = moduleRef.get(TokenService);
  });

  it("returns the value once and stores only its hash, which audit never sees", async () => {
    tx.project.findUnique.mockResolvedValue({ id: "p" });
    tx.token.create.mockResolvedValue(stored);

    const created = await service.create("p", { name: "kanban" }, ACTOR);

    const { data, select } = tx.token.create.mock.calls[0][0];
    expect(data.tokenHash).toBe(hashToken(created.token));
    expect(select).not.toHaveProperty("tokenHash");
    const audited = JSON.stringify(record.mock.calls[0][2]);
    expect(audited).not.toContain(created.token);
    expect(audited).not.toContain(data.tokenHash);
  });

  it("refuses a token for an application that does not exist", async () => {
    tx.project.findUnique.mockResolvedValue(null);
    await expect(
      service.create("p", { name: "x" }, ACTOR),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("revokes for good and records it", async () => {
    tx.token.findFirst.mockResolvedValue(stored);
    tx.token.update.mockResolvedValue(stored);

    await service.revoke("p", "t", ACTOR);

    expect(tx.token.update.mock.calls[0][0].data).toMatchObject({
      active: false,
    });
    expect(record.mock.calls[0][2].changes).toEqual({
      revoked: { from: false, to: true },
    });
  });

  it("does not change a revoked token", async () => {
    tx.token.findFirst.mockResolvedValue({ ...stored, revokedAt: new Date() });
    await expect(
      service.update("p", "t", { active: true }, ACTOR),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(tx.token.update).not.toHaveBeenCalled();
  });

  it("writes nothing when nothing changed", async () => {
    tx.token.findFirst.mockResolvedValue(stored);
    await service.update("p", "t", { name: "kanban", active: true }, ACTOR);
    expect(tx.token.update).not.toHaveBeenCalled();
    expect(record).not.toHaveBeenCalled();
  });

  it("does not reach a token of another application", async () => {
    tx.token.findFirst.mockResolvedValue(null);
    await expect(service.revoke("other", "t", ACTOR)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(tx.token.findFirst.mock.calls[0][0].where).toEqual({
      id: "t",
      projectId: "other",
    });
  });

  it("lists the tokens of one application without the hash", async () => {
    tx.token.findMany.mockResolvedValue([stored]);
    tx.token.count.mockResolvedValue(1);

    const result = await service.findAll("p", { page: 1, size: 10 });

    const { where, select } = tx.token.findMany.mock.calls[0][0];
    expect(where).toEqual({ projectId: "p" });
    expect(select).not.toHaveProperty("tokenHash");
    expect(result.meta.total).toBe(1);
  });

  it("renames and deactivates, recording both changes", async () => {
    tx.token.findFirst.mockResolvedValue(stored);
    tx.token.update.mockResolvedValue({
      ...stored,
      name: "novo",
      active: false,
    });

    await service.update("p", "t", { name: "novo", active: false }, ACTOR);

    expect(record.mock.calls[0][2].changes).toEqual({
      name: { from: "kanban", to: "novo" },
      active: { from: true, to: false },
    });
  });
});
