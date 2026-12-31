import { cleanFileName, namePrefix, numberedName } from "./file-name.utils.js";

describe("cleanFileName", () => {
  it("keeps accents and drops any path and control characters", () => {
    expect(cleanFileName("relatório.pdf")).toBe("relatório.pdf");
    expect(cleanFileName("../../etc/passwd")).toBe("passwd");
    expect(cleanFileName("C:\\tmp\\a\n.png")).toBe("a.png");
  });

  it("names what has no usable name", () => {
    expect(cleanFileName("..")).toBe("file");
    expect(cleanFileName("")).toBe("file");
  });

  it("shortens long names keeping the extension", () => {
    const name = cleanFileName(`${"a".repeat(300)}.png`);
    expect(name).toHaveLength(255);
    expect(name.endsWith(".png")).toBe(true);
  });
});

describe("numberedName", () => {
  it("adds the number before the extension", () => {
    expect(numberedName("foto.png", 2)).toBe("foto (2).png");
    expect(numberedName(".env", 3)).toBe(".env (3)");
  });
});

describe("namePrefix", () => {
  it("is shared by a name and its numbered versions", () => {
    for (const name of ["foto.png", ".env", `${"a".repeat(251)}.png`]) {
      expect(numberedName(name, 1000).startsWith(namePrefix(name))).toBe(true);
    }
  });
});
