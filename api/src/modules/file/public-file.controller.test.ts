import { jest } from "@jest/globals";
import { Test } from "@nestjs/testing";
import { FileService } from "./file.service.js";
import { PublicFileController } from "./public-file.controller.js";

describe("PublicFileController", () => {
  const findBySlug = jest.fn<(slug: string) => Promise<any>>();
  let controller: PublicFileController;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PublicFileController],
      providers: [{ provide: FileService, useValue: { findBySlug } }],
    }).compile();
    controller = moduleRef.get(PublicFileController);
  });

  it("sends the file with safe headers", async () => {
    findBySlug.mockResolvedValue({
      file: { name: "a.html", mimeType: "text/html" },
      path: "/x",
    });
    const sendFile = jest.fn();

    await controller.download(
      "slug",
      undefined,
      { sendFile } as any,
      jest.fn(),
    );

    const [path, options] = sendFile.mock.calls[0] as [string, any];
    expect(path).toBe("/x");
    expect(options.headers["Content-Disposition"]).toMatch(/^attachment/);
  });
});
