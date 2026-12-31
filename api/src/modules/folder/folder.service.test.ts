import { jest } from "@jest/globals";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../database/prisma.service.js";
import { AuditService } from "../audit/audit.service.js";
import { FolderService } from "./folder.service.js";

const USER = { type: "USER", id: "u", name: "Admin" } as const;
const TOKEN = {
  type: "TOKEN",
  id: "t",
  name: "kanban",
  projectId: "p",
} as const;
const folder = (id: string, parentId: string | null = null, name = id) => ({
  id,
  name,
  parentId,
  projectId: "p",
  size: 0n,
});

describe("FolderService", () => {
  const fn = () => jest.fn<(args: any) => Promise<any>>();
  const tx = {
    $queryRaw: fn(),
    $executeRaw: fn(),
    project: { findUnique: fn() },
    folder: {
      findMany: fn(),
      findFirst: fn(),
      findUnique: fn(),
      count: fn(),
      create: fn(),
      update: fn(),
      delete: fn(),
    },
    file: { count: fn() },
  };
  const record = jest.fn<(...args: any[]) => Promise<void>>();
  let service: FolderService;

  beforeEach(async () => {
    jest.resetAllMocks();
    tx.$queryRaw.mockResolvedValue([{ id: "p" }]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        FolderService,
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
    service = moduleRef.get(FolderService);
  });

  it("lists the root of the token application", async () => {
    tx.folder.findMany.mockResolvedValue([]);
    tx.folder.count.mockResolvedValue(0);
    await service.findAll({ page: 1, size: 10 }, TOKEN);
    expect(tx.folder.count.mock.calls[0][0].where).toEqual({
      projectId: "p",
      parentId: null,
    });
  });

  it("returns the path from the root", async () => {
    tx.folder.findFirst.mockResolvedValue(folder("c", "b"));
    tx.folder.findUnique
      .mockResolvedValueOnce(folder("b", "a"))
      .mockResolvedValueOnce(folder("a"));
    const found = await service.findOne("c", USER);
    expect(found.path.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });

  it("creates and records who did it", async () => {
    tx.folder.findFirst.mockResolvedValue(null);
    tx.folder.create.mockResolvedValue(folder("a"));
    await service.create({ name: "a" }, TOKEN);
    expect(record.mock.calls[0][1]).toBe(TOKEN);
    expect(record.mock.calls[0][2]).toMatchObject({
      action: "CREATE",
      entityType: "folder",
    });
  });

  it("refuses a repeated name in the same place", async () => {
    tx.folder.findFirst.mockResolvedValue(folder("a"));
    await expect(service.create({ name: "a" }, TOKEN)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it.each([
    ["itself", "a"],
    ["a descendant", "b"],
  ])("refuses to move a folder into %s", async (_label, target) => {
    tx.folder.findFirst
      .mockResolvedValueOnce(folder("a"))
      .mockResolvedValueOnce(folder("a"))
      .mockResolvedValue(folder(target));
    tx.folder.findUnique
      .mockResolvedValueOnce(folder(target, target === "a" ? null : "a"))
      .mockResolvedValueOnce(folder("a"));
    await expect(
      service.update("a", { parentId: target }, USER),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(tx.folder.update).not.toHaveBeenCalled();
  });

  it("refuses the cycle when the id comes in another case", async () => {
    tx.folder.findFirst.mockResolvedValue(folder("a"));
    tx.folder.findUnique.mockResolvedValueOnce(folder("a"));
    await expect(
      service.update("A", { parentId: "a" }, USER),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(tx.folder.update).not.toHaveBeenCalled();
  });

  it("renames and records the change", async () => {
    tx.folder.findFirst
      .mockResolvedValueOnce(folder("a"))
      .mockResolvedValueOnce(folder("a"))
      .mockResolvedValue(null);
    tx.folder.update.mockResolvedValue(folder("a", null, "new"));
    await service.update("a", { name: "new" }, USER);
    expect(record.mock.calls[0][2].changes).toEqual({
      name: { from: "a", to: "new" },
    });
  });

  it("writes nothing when nothing changed", async () => {
    tx.folder.findFirst.mockResolvedValue(folder("a"));
    await service.update("a", { name: "a", parentId: null }, USER);
    expect(tx.folder.update).not.toHaveBeenCalled();
  });

  it.each([
    [1, 0],
    [0, 1],
  ])("keeps a folder with %i folders and %i files", async (folders, files) => {
    tx.folder.findFirst.mockResolvedValue(folder("a"));
    tx.folder.count.mockResolvedValue(folders);
    tx.file.count.mockResolvedValue(files);
    await expect(service.remove("a", USER)).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(tx.folder.delete).not.toHaveBeenCalled();
  });

  it("deletes an empty folder and records it", async () => {
    tx.folder.findFirst.mockResolvedValue(folder("a"));
    tx.folder.count.mockResolvedValue(0);
    tx.file.count.mockResolvedValue(0);
    await service.remove("a", USER);
    expect(record.mock.calls[0][2]).toMatchObject({ action: "DELETE" });
  });

  it("hides a folder of another application from a token", async () => {
    tx.folder.findFirst.mockResolvedValue(null);
    await expect(service.remove("a", TOKEN)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(tx.folder.findFirst.mock.calls[0][0].where).toEqual({
      id: "a",
      projectId: "p",
    });
  });

  it("moves the folder total from the old parents to the new ones", async () => {
    const moved = { ...folder("a", "old"), size: 30n };
    tx.folder.findFirst
      .mockResolvedValueOnce(moved)
      .mockResolvedValueOnce(moved)
      .mockResolvedValueOnce(folder("new"))
      .mockResolvedValue(null);
    tx.folder.findUnique.mockResolvedValue(folder("new"));
    tx.folder.update.mockResolvedValue(folder("a", "new"));
    await service.update("a", { parentId: "new" }, USER);
    expect(
      tx.$executeRaw.mock.calls.map((call: any[]) => call.slice(1)),
    ).toEqual([
      ["old", -30n],
      ["new", 30n],
    ]);
  });

  it("refuses to create in an application that does not exist", async () => {
    tx.$queryRaw.mockResolvedValue([]);
    await expect(service.create({ name: "a" }, TOKEN)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
