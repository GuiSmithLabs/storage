import { fileClient } from "./file-client";

class FakeXhr {
  static last: FakeXhr;
  static status = 201;
  static body = '{"id":"f"}';
  status = 0;
  statusText = "";
  responseText = "";
  withCredentials = false;
  upload: { onprogress?: (event: object) => void } = {};
  onload?: () => void;
  onerror?: () => void;
  url = "";
  form?: FormData;

  constructor() {
    FakeXhr.last = this;
  }
  open(_method: string, url: string) {
    this.url = url;
  }
  send(form: FormData) {
    this.form = form;
    this.upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 4 });
    this.status = FakeXhr.status;
    this.responseText = FakeXhr.body;
    this.onload?.();
  }
}

const file = new File(["x"], "a.png");

describe("fileClient", () => {
  beforeAll(() => {
    global.XMLHttpRequest = FakeXhr as unknown as typeof XMLHttpRequest;
  });

  it("uploads with credentials and reports progress", async () => {
    FakeXhr.status = 201;
    const progress = jest.fn();

    await expect(fileClient.upload("p", "d", file, progress)).resolves.toEqual({ id: "f" });

    expect(FakeXhr.last.url).toBe("/api/v1/files");
    expect(FakeXhr.last.withCredentials).toBe(true);
    expect(FakeXhr.last.form?.get("folderId")).toBe("d");
    expect(progress).toHaveBeenCalledWith(25);
  });

  it("omits the folder at the root and rejects with the status", async () => {
    FakeXhr.status = 413;

    await expect(fileClient.upload("p", null, file, jest.fn())).rejects.toMatchObject({
      status: 413,
    });
    expect(FakeXhr.last.form?.has("folderId")).toBe(false);
  });

  it("rejects a response that is not JSON", async () => {
    FakeXhr.status = 201;
    FakeXhr.body = "<html>";

    await expect(fileClient.upload("p", null, file, jest.fn())).rejects.toMatchObject({
      status: 201,
    });
    FakeXhr.body = '{"id":"f"}';
  });

  it("lists, moves and removes", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: [], meta: { nextPage: null } }),
    });

    await fileClient.listAll("p", "d");
    await fileClient.update("f", { folderId: null });
    await fileClient.remove("f");

    expect((global.fetch as jest.Mock).mock.calls.map(([url]) => url)).toEqual([
      "/api/v1/files?projectId=p&folderId=d&page=1&size=100",
      "/api/v1/files/f",
      "/api/v1/files/f",
    ]);
  });
});
