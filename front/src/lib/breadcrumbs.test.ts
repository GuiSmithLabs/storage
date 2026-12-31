import { buildBreadcrumbs } from "./breadcrumbs";

describe("buildBreadcrumbs", () => {
  it("has one item per translated segment", () => {
    expect(buildBreadcrumbs("/users/edit/")).toEqual([
      { labelKey: "nav.users", href: "/users/" },
      { labelKey: "common.editBreadcrumb", href: "/users/edit/" },
    ]);
  });

  it("ends an edit screen with the record id", () => {
    expect(buildBreadcrumbs("/users/edit/", new URLSearchParams("id=abc"))).toEqual([
      { labelKey: "nav.users", href: "/users/" },
      { labelKey: "common.editBreadcrumb", href: undefined },
      { label: "abc" },
    ]);
  });

  it("shows what the history is about: type and record id", () => {
    expect(buildBreadcrumbs("/history/", new URLSearchParams("type=user&id=abc"))).toEqual([
      { labelKey: "nav.history" },
      { labelKey: "history.types.user", href: "/users/" },
      { label: "abc" },
    ]);
  });

  it("keeps an unknown history type as-is", () => {
    expect(buildBreadcrumbs("/history/", new URLSearchParams("type=x&id=1"))).toEqual([
      { labelKey: "nav.history" },
      { label: "x" },
      { label: "1" },
    ]);
  });

  it("does not take inherited object keys as a history type", () => {
    const query = new URLSearchParams("type=constructor&id=1");
    expect(buildBreadcrumbs("/history/", query)[1]).toEqual({ label: "constructor" });
  });

  it("keeps untranslated segments as-is", () => {
    expect(buildBreadcrumbs("/unknown/")).toEqual([{ label: "unknown", href: "/unknown/" }]);
  });
});
