import { folderClient } from "./folder-client";

const calls = () => (global.fetch as jest.Mock).mock.calls;

describe("folderClient", () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: [], meta: { nextPage: null } }),
    });
  });

  it("lists the root without parentId and a folder with it", async () => {
    await folderClient.listAll("p", null);
    await folderClient.listAll("p", "d");

    expect(calls()[0][0]).toBe("/api/v1/folders?projectId=p&page=1&size=100");
    expect(calls()[1][0]).toBe("/api/v1/folders?projectId=p&parentId=d&page=1&size=100");
  });

  it("creates, moves and removes", async () => {
    await folderClient.create("p", null, "fotos");
    await folderClient.update("d", { parentId: null });
    await folderClient.remove("d");

    expect(calls().map(([url, init]) => [url, init.method, init.body])).toEqual([
      ["/api/v1/folders", "POST", '{"projectId":"p","parentId":null,"name":"fotos"}'],
      ["/api/v1/folders/d", "PATCH", '{"parentId":null}'],
      ["/api/v1/folders/d", "DELETE", undefined],
    ]);
  });
});
