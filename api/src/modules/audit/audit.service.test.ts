import { jest } from "@jest/globals";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../database/prisma.service.js";
import { AuditService } from "./audit.service.js";

describe("AuditService", () => {
  const prisma = {
    auditLog: {
      findMany: jest.fn<(args: any) => Promise<any>>(),
      count: jest.fn<(args: any) => Promise<any>>(),
    },
  };
  let service: AuditService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [AuditService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(AuditService);
  });

  it("records who did the action, through the given transaction", async () => {
    const create = jest.fn<(args: any) => Promise<any>>();

    await service.record(
      { auditLog: { create } } as any,
      { type: "TOKEN", id: "t1", name: "kanban" },
      {
        action: "DELETE",
        entityType: "file",
        entityId: "f1",
        entityName: "a.png",
      },
    );

    expect(create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorType: "TOKEN",
        actorName: "kanban",
        action: "DELETE",
      }),
    });
  });

  it("records nothing for an update that changed nothing", async () => {
    const create = jest.fn<(args: any) => Promise<any>>();

    await service.record(
      { auditLog: { create } } as any,
      { type: "USER", id: "u1", name: "Admin" },
      {
        action: "UPDATE",
        entityType: "user",
        entityId: "u2",
        entityName: "A",
        changes: {},
      },
    );

    expect(create).not.toHaveBeenCalled();
  });

  it("lists a record history, newest first", async () => {
    prisma.auditLog.findMany.mockResolvedValueOnce([{ id: "1" }]);
    prisma.auditLog.count.mockResolvedValueOnce(1);

    const result = await service.findAll({
      page: 1,
      size: 10,
      entityType: "user",
      entityId: "u1",
    });

    expect(prisma.auditLog.findMany.mock.calls[0][0]).toMatchObject({
      where: { entityType: "user", entityId: "u1" },
      orderBy: { createdAt: "desc" },
    });
    expect(result.meta.total).toBe(1);
  });
});
