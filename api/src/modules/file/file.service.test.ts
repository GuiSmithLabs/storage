import { jest } from "@jest/globals";
import {
  BadRequestException,
  NotFoundException,
  PayloadTooLargeException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../../database/prisma.service.js";
import { AuditService } from "../audit/audit.service.js";
import { FolderService } from "../folder/folder.service.js";
import { DiskService } from "./disk.service.js";
import { FileService } from "./file.service.js";

const TOKEN = {
  type: "TOKEN",
  id: "t",
  name: "kanban",
  projectId: "p",
} as const;
const stored = {
  id: "f",
  projectId: "p",
  folderId: null,
  name: "foto.png",
  publicSlug: "slug",
  mimeType: "image/png",
  size: 10,
};
const content = {
  path: "/tmp/x",
  originalname: "foto.png",
  mimetype: "image/png",
  size: 10,
};

describe("FileService", () => {
  const fn = () => jest.fn<(args: any) => Promise<any>>();
  const tx = {
    $queryRaw: fn(),
    $executeRaw: fn(),
    project: { findUnique: fn() },
    file: {
      findMany: fn(),
      findFirst: fn(),
      findUnique: fn(),
      count: fn(),
      create: fn(),
      update: fn(),
      delete: fn(),
    },
  };
  const record = jest.fn<(...args: any[]) => Promise<void>>();
  const assertFolder = jest.fn<(...args: any[]) => Promise<void>>();
  const disk = {
    path: (file: { id: string }) => `/uploads/${file.id}`,
    store: jest.fn<(...args: any[]) => Promise<void>>(),
    delete: jest.fn<(path: string) => Promise<void>>(),
  };
  let service: FileService;

  beforeEach(async () => {
    jest.resetAllMocks();
    tx.$queryRaw.mockResolvedValue([{ id: "p" }]);
    tx.project.findUnique.mockResolvedValue({ id: "p", maxFileSizeMb: 1 });
    const moduleRef = await Test.createTestingModule({
      providers: [
        FileService,
        {
          provide: PrismaService,
          useValue: {
            ...tx,
            $transaction: (run: (t: typeof tx) => unknown) => run(tx),
          },
        },
        { provide: AuditService, useValue: { record } },
        { provide: FolderService, useValue: { assertFolder } },
        { provide: DiskService, useValue: disk },
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => "https://s.test/" },
        },
      ],
    }).compile();
    service = moduleRef.get(FileService);
  });

  it("uploads, returns the public url and records the token", async () => {
    tx.file.findMany.mockResolvedValue([]);
    tx.file.create.mockResolvedValue(stored);

    const file = await service.upload(content, {}, TOKEN);

    expect(file.url).toBe("https://s.test/files/slug");
    expect(tx.file.create.mock.calls[0][0].data.publicSlug).toHaveLength(43);
    expect(disk.store).toHaveBeenCalledWith("/tmp/x", stored);
    expect(record.mock.calls[0][1]).toBe(TOKEN);
  });

  it("numbers a repeated name with a single query, even after many copies", async () => {
    const names = [
      "foto.png",
      ...Array.from({ length: 500 }, (_, i) => `foto (${i + 2}).png`),
    ];
    tx.file.findMany.mockResolvedValue(names.map((name) => ({ name })));
    tx.file.create.mockResolvedValue(stored);

    await service.upload(content, {}, TOKEN);

    expect(tx.file.create.mock.calls[0][0].data.name).toBe("foto (502).png");
    expect(tx.file.findMany).toHaveBeenCalledTimes(1);
  });

  it("refuses a file above the application limit", async () => {
    const large = { ...content, size: 2 * 1024 * 1024 };
    await expect(service.upload(large, {}, TOKEN)).rejects.toBeInstanceOf(
      PayloadTooLargeException,
    );
    expect(tx.file.create).not.toHaveBeenCalled();
    expect(disk.store).not.toHaveBeenCalled();
  });

  it("refuses an upload without a file", async () => {
    await expect(service.upload(undefined, {}, TOKEN)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it("leaves no orphan when the database gives up", async () => {
    tx.file.findMany.mockResolvedValue([]);
    tx.file.create.mockResolvedValue(stored);
    const commit = new Error("commit failed");
    (service as any).prisma.$transaction = async (run: any) => {
      await run(tx);
      throw commit;
    };
    await expect(service.upload(content, {}, TOKEN)).rejects.toBe(commit);
    expect(disk.delete).toHaveBeenCalledWith("/uploads/f");
  });

  it("moves without changing the url and records the change", async () => {
    tx.file.findFirst.mockResolvedValue(stored);
    tx.file.findMany.mockResolvedValue([]);
    tx.file.update.mockResolvedValue({ ...stored, folderId: "d" });

    const file = await service.update("f", { folderId: "d" }, TOKEN);

    expect(file.url).toBe("https://s.test/files/slug");
    expect(record.mock.calls[0][2].changes).toEqual({
      folderId: { from: null, to: "d" },
    });
  });

  it("writes nothing when nothing changed", async () => {
    tx.file.findFirst.mockResolvedValue(stored);
    await service.update("f", { name: "foto.png" }, TOKEN);
    expect(tx.file.update).not.toHaveBeenCalled();
  });

  it("deletes the record and then the content", async () => {
    tx.file.findFirst.mockResolvedValue(stored);
    await service.remove("f", TOKEN);
    expect(record.mock.calls[0][2]).toMatchObject({
      action: "DELETE",
      entityType: "file",
    });
    expect(disk.delete).toHaveBeenCalledWith("/uploads/f");
  });

  it("hides a file of another application from a token", async () => {
    tx.file.findFirst.mockResolvedValue(null);
    await expect(service.findOne("f", TOKEN)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(tx.file.findFirst.mock.calls[0][0].where).toEqual({
      id: "f",
      projectId: "p",
    });
  });

  it("lists with urls and finds by public link", async () => {
    tx.file.findMany.mockResolvedValue([stored]);
    tx.file.count.mockResolvedValue(1);
    const list = await service.findAll({ page: 1, size: 10 }, TOKEN);
    expect(list.data[0].url).toBe("https://s.test/files/slug");

    tx.file.findUnique.mockResolvedValueOnce(stored);
    await expect(service.findBySlug("slug")).resolves.toMatchObject({
      path: "/uploads/f",
    });
    tx.file.findUnique.mockResolvedValueOnce(null);
    await expect(service.findBySlug("x")).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  // Parâmetros de cada soma: [bytes, id]
  const sums = () =>
    tx.$executeRaw.mock.calls.map((call: any[]) => call.slice(1));

  it("adds the upload to the folder and to the application", async () => {
    tx.file.findMany.mockResolvedValue([]);
    tx.file.create.mockResolvedValue({ ...stored, folderId: "d" });
    await service.upload(content, { folderId: "d" }, TOKEN);
    expect(sums()).toEqual([
      ["d", 10],
      [10, "p"],
    ]);
  });

  it("carries the size to the new folder when moving", async () => {
    tx.file.findFirst.mockResolvedValue({ ...stored, folderId: "a" });
    tx.file.findMany.mockResolvedValue([]);
    tx.file.update.mockResolvedValue({ ...stored, folderId: "b" });
    await service.update("f", { folderId: "b" }, TOKEN);
    expect(sums()).toEqual([
      ["a", -10],
      ["b", 10],
    ]);
  });

  it("takes the size back when deleting", async () => {
    tx.file.findFirst.mockResolvedValue({ ...stored, folderId: "d" });
    await service.remove("f", TOKEN);
    expect(sums()).toEqual([
      ["d", -10],
      [-10, "p"],
    ]);
  });
});
