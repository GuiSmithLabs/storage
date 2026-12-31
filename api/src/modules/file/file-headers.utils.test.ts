import { fileHeaders } from "./file-headers.utils.js";

describe("fileHeaders", () => {
  it.each(["image/png", "image/jpeg", "application/pdf"])(
    "opens %s in the browser",
    (mimeType) => {
      const headers = fileHeaders({ name: "a", mimeType });
      expect(headers["Content-Type"]).toBe(mimeType);
      expect(headers["Content-Disposition"]).toMatch(/^inline/);
    },
  );

  it.each(["text/html", "image/svg+xml", "text/javascript", "constructor"])(
    "downloads %s",
    (mimeType) => {
      const headers = fileHeaders({ name: "a", mimeType });
      expect(headers["Content-Type"]).toBe("application/octet-stream");
      expect(headers["Content-Disposition"]).toMatch(/^attachment/);
      expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    },
  );

  it("forces the download and encodes the name", () => {
    const headers = fileHeaders(
      { name: "ação (1)'.png", mimeType: "image/png" },
      true,
    );
    expect(headers["Content-Disposition"]).toBe(
      "attachment; filename*=UTF-8''a%C3%A7%C3%A3o%20%281%29%27.png",
    );
  });
});
