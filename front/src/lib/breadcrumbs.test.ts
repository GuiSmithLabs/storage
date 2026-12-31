import { buildBreadcrumbs } from "./breadcrumbs";

describe("buildBreadcrumbs", () => {
  it("has one item per translated segment", () => {
    expect(buildBreadcrumbs("/users/edit/")).toEqual([
      { labelKey: "nav.users", href: "/users/" },
      { labelKey: "common.editBreadcrumb", href: "/users/edit/" },
    ]);
  });

  it("keeps untranslated segments as-is", () => {
    expect(buildBreadcrumbs("/unknown/")).toEqual([{ label: "unknown", href: "/unknown/" }]);
  });
});
