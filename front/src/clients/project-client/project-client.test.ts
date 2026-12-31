import { projectClient } from "./project-client";

const respond = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const calls = () => (global.fetch as jest.Mock).mock.calls;

describe("projectClient", () => {
  it("creates with POST and updates the encoded id with PATCH", async () => {
    global.fetch = jest.fn().mockResolvedValue(respond({}));

    await projectClient.create({ name: "K" });
    await projectClient.update("a/b", { active: false });

    expect(calls()[0]).toEqual(["/api/v1/projects", expect.objectContaining({ method: "POST" })]);
    expect(calls()[1][0]).toBe("/api/v1/projects/a%2Fb");
    expect(calls()[1][1]).toMatchObject({ method: "PATCH", body: '{"active":false}' });
  });
});
