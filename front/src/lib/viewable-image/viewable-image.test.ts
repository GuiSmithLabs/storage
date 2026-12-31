import { isViewableImage } from "./viewable-image";

describe("isViewableImage", () => {
  it("accepts only the images the API serves inline", () => {
    expect(isViewableImage("image/png")).toBe(true);
    expect(isViewableImage("image/svg+xml")).toBe(false);
    expect(isViewableImage("image/heic")).toBe(false);
  });
});
