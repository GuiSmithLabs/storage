import { auditClient } from "./audit-client";

describe("auditClient", () => {
  it("asks for one record history, paginated", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });

    await auditClient.list("user", "a b", 2);

    expect((global.fetch as jest.Mock).mock.calls[0][0]).toBe(
      "/api/v1/audit-logs?entityType=user&entityId=a+b&page=2&size=20",
    );
  });

  it("lists everything that belongs to an application", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });

    await auditClient.list("project", "p", 1);

    expect((global.fetch as jest.Mock).mock.calls[0][0]).toBe(
      "/api/v1/audit-logs?projectId=p&page=1&size=20",
    );
  });
});
