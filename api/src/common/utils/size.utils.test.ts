import { jest } from "@jest/globals";
import { addToFolders, addToProject, lockProject } from "./size.utils.js";

describe("size utils", () => {
  const $queryRaw = jest.fn<(...args: any[]) => Promise<unknown[]>>();
  const $executeRaw = jest.fn<(...args: any[]) => Promise<number>>();
  const db = { $queryRaw, $executeRaw } as any;

  beforeEach(() => jest.resetAllMocks());

  it.each([
    [[{ id: "p" }], true],
    [[], false],
  ])("locks the application and tells if it exists", async (rows, found) => {
    $queryRaw.mockResolvedValue(rows);
    expect(await lockProject(db, "p")).toBe(found);
  });

  it("adds to the application", async () => {
    await addToProject(db, "p", -5);
    expect($executeRaw.mock.calls[0].slice(1)).toEqual([-5, "p"]);
  });

  it("adds to the folder and the ones above it", async () => {
    await addToFolders(db, "d", 10n);
    expect($executeRaw.mock.calls[0].slice(1)).toEqual(["d", 10n]);
  });

  it.each([
    [null, 10],
    ["d", 0],
    ["d", 0n],
  ])("writes nothing for folder %s and %s bytes", async (folder, bytes) => {
    await addToFolders(db, folder, bytes);
    expect($executeRaw).not.toHaveBeenCalled();
  });
});
