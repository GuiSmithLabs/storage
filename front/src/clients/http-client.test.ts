import { ApiError, request } from "./http-client";

const mockFetch = (response: Partial<Response> & { json?: () => Promise<unknown> }) => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, ...response });
  return global.fetch as jest.Mock;
};

describe("request", () => {
  it("sends cookies and JSON body, and parses the response", async () => {
    const fetchMock = mockFetch({ json: async () => ({ ok: 1 }) });

    const result = await request("/v1/x", { method: "POST", body: { a: 1 } });

    expect(result).toEqual({ ok: 1 });
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/x", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: '{"a":1}',
    });
  });

  it("returns undefined on 204", async () => {
    mockFetch({ status: 204 });
    await expect(request("/v1/x")).resolves.toBeUndefined();
  });

  it("throws ApiError with the API message on failure", async () => {
    mockFetch({ ok: false, status: 401, json: async () => ({ message: "Unauthorized" }) });
    await expect(request("/v1/x")).rejects.toMatchObject({ status: 401, message: "Unauthorized" });
    await expect(request("/v1/x")).rejects.toBeInstanceOf(ApiError);
  });

  it("joins validation message arrays", async () => {
    mockFetch({ ok: false, status: 400, json: async () => ({ message: ["a", "b"] }) });
    await expect(request("/v1/x")).rejects.toMatchObject({ message: "a, b" });
  });

  it("falls back to statusText when the body is not JSON", async () => {
    mockFetch({
      ok: false,
      status: 502,
      statusText: "Bad Gateway",
      json: async () => {
        throw new Error("no json");
      },
    });
    await expect(request("/v1/x")).rejects.toMatchObject({ message: "Bad Gateway" });
  });
});
