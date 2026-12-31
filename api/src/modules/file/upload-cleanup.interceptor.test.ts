import { jest } from "@jest/globals";
import { Test } from "@nestjs/testing";
import { lastValueFrom, of, throwError } from "rxjs";
import { DiskService } from "./disk.service.js";
import { UploadCleanupInterceptor } from "./upload-cleanup.interceptor.js";

describe("UploadCleanupInterceptor", () => {
  const remove = jest.fn<(path: string) => Promise<void>>();
  const context = {
    switchToHttp: () => ({ getRequest: () => ({ file: { path: "/tmp/x" } }) }),
  } as any;
  let interceptor: UploadCleanupInterceptor;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        UploadCleanupInterceptor,
        { provide: DiskService, useValue: { delete: remove } },
      ],
    }).compile();
    interceptor = moduleRef.get(UploadCleanupInterceptor);
  });

  beforeEach(() => remove.mockReset());

  it("removes the temporary file after success", async () => {
    await lastValueFrom(
      interceptor.intercept(context, { handle: () => of(1) }),
    );
    expect(remove).toHaveBeenCalledWith("/tmp/x");
  });

  it("removes the temporary file after a failure", async () => {
    const handle = () => throwError(() => new Error("invalid"));
    await expect(
      lastValueFrom(interceptor.intercept(context, { handle })),
    ).rejects.toThrow();
    expect(remove).toHaveBeenCalledWith("/tmp/x");
  });
});
