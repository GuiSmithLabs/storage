import { tokenClient } from "./token-client";

const respond = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const calls = () => (global.fetch as jest.Mock).mock.calls;

describe("tokenClient", () => {
  it("creates with a name, updates and revokes under the application", async () => {
    global.fetch = jest.fn().mockResolvedValue(respond({}));

    await tokenClient.create("p", "kanban");
    await tokenClient.update("p", "t", { active: false });
    await tokenClient.revoke("p", "t");

    expect(calls().map(([url, init]) => [url, init.method])).toEqual([
      ["/api/v1/projects/p/tokens", "POST"],
      ["/api/v1/projects/p/tokens/t", "PATCH"],
      ["/api/v1/projects/p/tokens/t/revoke", "POST"],
    ]);
    expect(calls()[0][1].body).toBe('{"name":"kanban"}');
  });
});
