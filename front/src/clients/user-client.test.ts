import { userClient } from "./user-client";

const respond = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

describe("userClient", () => {
  it("listAll follows pagination until there is no next page", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce(respond({ data: [{ id: "1" }], meta: { nextPage: 2 } }))
      .mockResolvedValueOnce(respond({ data: [{ id: "2" }], meta: { nextPage: null } }));

    const users = await userClient.listAll();

    expect(users.map((u) => u.id)).toEqual(["1", "2"]);
    expect((global.fetch as jest.Mock).mock.calls.map((c) => c[0])).toEqual([
      "/api/v1/users?page=1&size=100",
      "/api/v1/users?page=2&size=100",
    ]);
  });

  it("update sends PATCH to the encoded id", async () => {
    global.fetch = jest.fn().mockResolvedValue(respond({ id: "a/b" }));

    await userClient.update("a/b", { name: "X" });

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/v1/users/a%2Fb",
      expect.objectContaining({ method: "PATCH", body: '{"name":"X"}' }),
    );
  });

  it("get encodes the id and create sends POST", async () => {
    global.fetch = jest.fn().mockResolvedValue(respond({ id: "1" }));

    await userClient.get("a b");
    await userClient.create({ name: "N", email: "n@x.com", password: "123456" });

    const calls = (global.fetch as jest.Mock).mock.calls;
    expect(calls[0][0]).toBe("/api/v1/users/a%20b");
    expect(calls[1][0]).toBe("/api/v1/users");
    expect(calls[1][1]).toMatchObject({ method: "POST" });
  });
});
