import { BadRequestException, NotFoundException } from "@nestjs/common";
import { scopeProject } from "./project-scope.utils.js";

const user = { type: "USER", id: "u", name: "Admin" } as const;
const token = {
  type: "TOKEN",
  id: "t",
  name: "kanban",
  projectId: "p",
} as const;

describe("scopeProject", () => {
  it("takes the application from the token and hides any other", () => {
    expect(scopeProject(token)).toBe("p");
    expect(scopeProject(token, "p")).toBe("p");
    expect(() => scopeProject(token, "x")).toThrow(NotFoundException);
  });

  it("requires the user to name the application", () => {
    expect(scopeProject(user, "p")).toBe("p");
    expect(() => scopeProject(user)).toThrow(BadRequestException);
  });
});
