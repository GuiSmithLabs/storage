import { fetchAllPages } from "./fetch-all-pages";

const respond = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

describe("fetchAllPages", () => {
  it("appends pagination with ? when the path has no query", async () => {
    global.fetch = jest.fn().mockResolvedValue(respond({ data: [], meta: { nextPage: null } }));

    await fetchAllPages("/v1/things");

    expect(global.fetch).toHaveBeenCalledWith("/api/v1/things?page=1&size=100", expect.anything());
  });

  it("appends pagination with & when the path already has a query", async () => {
    global.fetch = jest.fn().mockResolvedValue(respond({ data: [], meta: { nextPage: null } }));

    await fetchAllPages("/v1/things?projectId=p1");

    expect((global.fetch as jest.Mock).mock.calls[0][0]).toBe(
      "/api/v1/things?projectId=p1&page=1&size=100",
    );
  });

  it("stops when the API keeps returning a page that does not advance", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValue(respond({ data: [{ id: "1" }], meta: { nextPage: 1 } }));

    const items = await fetchAllPages<{ id: string }>("/v1/things");

    expect(items).toHaveLength(1);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
