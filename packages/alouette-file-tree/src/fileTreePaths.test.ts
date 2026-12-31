import { describe, expect, it } from "vitest";
import {
  getAncestorFolders,
  getNextExpandedFolders,
  getPathFrom,
  hasFileAsFolder,
  splitPath,
} from "./fileTreePaths.ts";

describe("getAncestorFolders", () => {
  it("goes from the root to the closest folder", () => {
    expect(getAncestorFolders("src/ui/Button.tsx")).toEqual([
      "src/",
      "src/ui/",
    ]);
    expect(getAncestorFolders("README.md")).toEqual([]);
  });
});

describe("hasFileAsFolder", () => {
  it("finds a file that is the folder of another", () => {
    expect(hasFileAsFolder(["src/a/b.ts", "src/a"])).toBe(true);
    expect(hasFileAsFolder(["src/a.ts", "src/ab/c.ts"])).toBe(false);
  });
});

describe("splitPath", () => {
  it("tells the name from the folder", () => {
    expect(splitPath("src/ui/Button.tsx")).toEqual({
      name: "Button.tsx",
      folder: "src/ui",
    });
    expect(splitPath("README.md")).toEqual({ name: "README.md", folder: "" });
  });
});

describe("getPathFrom", () => {
  it("leaves out the folder, for a path in it only", () => {
    expect(getPathFrom("src/ui", "src/ui/a/b.ts")).toBe("a/b.ts");
    expect(getPathFrom("src/ui", "src/uikit/b.ts")).toBe("src/uikit/b.ts");
    expect(getPathFrom("", "src/b.ts")).toBe("src/b.ts");
  });
});

describe("getNextExpandedFolders", () => {
  const previousPaths = ["docs/a.md", "src/b.ts"];
  const paths = ["src/b.ts", "docs/a.md", "lib/c.ts"];

  it("keeps a closed folder closed and opens a new one, in an open tree", () => {
    expect(
      getNextExpandedFolders({
        previousPaths,
        paths,
        expandedFolders: ["src/"],
        initialExpansion: "open",
      }),
    ).toEqual(["src/", "lib/"]);
  });

  it("leaves a new folder closed, in a closed tree", () => {
    expect(
      getNextExpandedFolders({
        previousPaths,
        paths,
        expandedFolders: ["src/"],
        initialExpansion: "closed",
      }),
    ).toEqual(["src/"]);
  });
});
