import { formatSize } from "./format-size";

describe("formatSize", () => {
  it("uses the largest unit that fits, in the language format", () => {
    expect(formatSize(512, "pt-BR")).toBe("512 B");
    expect(formatSize(1536, "pt-BR")).toBe("1,5 KB");
    expect(formatSize(10 * 1024 * 1024, "en-US")).toBe("10 MB");
    expect(formatSize(2 * 1024 ** 4, "en-US")).toBe("2,048 GB");
  });
});
