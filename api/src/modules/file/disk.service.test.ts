import { jest } from "@jest/globals";
import { Test } from "@nestjs/testing";
import { join } from "node:path";

// O disco é a fronteira: nada é gravado de verdade
const mkdir = jest.fn<(...args: unknown[]) => Promise<void>>();
const rename = jest.fn<(...args: unknown[]) => Promise<void>>();
const rm = jest.fn<(...args: unknown[]) => Promise<void>>();
jest.unstable_mockModule("node:fs/promises", () => ({ mkdir, rename, rm }));
const { DiskService, UPLOADS_DIR } = await import("./disk.service.js");

describe("DiskService", () => {
  let service: InstanceType<typeof DiskService>;
  const file = { projectId: "p", id: "f" };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [DiskService],
    }).compile();
    service = moduleRef.get(DiskService);
  });

  it("keeps each file under its application", () => {
    expect(service.path(file)).toBe(join(UPLOADS_DIR, "p", "f"));
  });

  it("creates the application folder before moving the upload into it", async () => {
    await service.store("/tmp/upload", file);

    expect(mkdir).toHaveBeenCalledWith(join(UPLOADS_DIR, "p"), {
      recursive: true,
    });
    expect(rename).toHaveBeenCalledWith(
      "/tmp/upload",
      join(UPLOADS_DIR, "p", "f"),
    );
    expect(mkdir.mock.invocationCallOrder[0]).toBeLessThan(
      rename.mock.invocationCallOrder[0],
    );
  });

  it("deletes without failing when the content is already gone", async () => {
    await service.delete("/x");
    expect(rm).toHaveBeenCalledWith("/x", { force: true });
  });
});
