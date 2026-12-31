import { jest } from "@jest/globals";
import { NotFoundException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../database/prisma.service.js";
import { AuditService } from "../audit/audit.service.js";
import { ProjectService } from "./project.service.js";

const ACTOR = { type: "USER", id: "u", name: "Admin" } as const;
const stored = {
  id: "p",
  name: "Kanban",
  description: null,
  active: true,
  maxFileSizeMb: 10,
};

describe("ProjectService", () => {
  const fn = () => jest.fn<(args: any) => Promise<any>>();
  const tx = {
    project: {
      create: fn(),
      findUnique: fn(),
      update: fn(),
      findMany: fn(),
      count: fn(),
    },
  };
  const record = jest.fn<(...args: any[]) => Promise<void>>();
  let service: ProjectService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectService,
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
    service = moduleRef.get(ProjectService);
  });

  it("records who created the application", async () => {
    tx.project.create.mockResolvedValue(stored);
    await service.create({ name: "Kanban" }, ACTOR);
    expect(record.mock.calls[0][2]).toMatchObject({
      action: "CREATE",
      projectId: "p",
    });
  });

  it("records only what changed", async () => {
    tx.project.findUnique.mockResolvedValue(stored);
    tx.project.update.mockResolvedValue({ ...stored, active: false });
    await service.update("p", { name: "Kanban", active: false }, ACTOR);
    expect(record.mock.calls[0][2].changes).toEqual({
      active: { from: true, to: false },
    });
  });

  it("writes nothing when nothing changed", async () => {
    tx.project.findUnique.mockResolvedValue(stored);
    await service.update("p", { name: "Kanban" }, ACTOR);
    expect(tx.project.update).not.toHaveBeenCalled();
    expect(record).not.toHaveBeenCalled();
  });

  it("answers not found", async () => {
    tx.project.findUnique.mockResolvedValue(null);
    await expect(service.update("p", {}, ACTOR)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it("lists applications, newest first", async () => {
    tx.project.findMany.mockResolvedValue([stored]);
    tx.project.count.mockResolvedValue(1);

    const result = await service.findAll({ page: 1, size: 10 });

    expect(tx.project.findMany.mock.calls[0][0].orderBy[0]).toEqual({
      createdAt: "desc",
    });
    expect(result.data).toEqual([stored]);
  });

  it("finds one application or answers not found", async () => {
    tx.project.findUnique.mockResolvedValueOnce(stored);
    await expect(service.findOne("p")).resolves.toEqual(stored);

    tx.project.findUnique.mockResolvedValueOnce(null);
    await expect(service.findOne("x")).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
