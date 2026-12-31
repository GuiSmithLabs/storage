import { actorFromRequest } from "./current-actor.decorator.js";

describe("actorFromRequest", () => {
  it("tells a token from a user", () => {
    expect(actorFromRequest({ user: { id: "u", name: "Admin" } })).toEqual({
      type: "USER",
      id: "u",
      name: "Admin",
    });
    expect(
      actorFromRequest({ user: { id: "t", name: "kanban", projectId: "p" } }),
    ).toEqual({
      type: "TOKEN",
      id: "t",
      name: "kanban",
      projectId: "p",
    });
  });
});
