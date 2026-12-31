import { ROUTES } from "./routes";

describe("ROUTES.browse", () => {
  it("builds the address of the chooser, an application and a folder", () => {
    expect(ROUTES.browse()).toBe("/browse/");
    expect(ROUTES.browse("p")).toBe("/browse/?projectId=p");
    expect(ROUTES.browse("p", "d")).toBe("/browse/?projectId=p&folderId=d");
    expect(ROUTES.browse(undefined, "d")).toBe("/browse/");
  });
});
