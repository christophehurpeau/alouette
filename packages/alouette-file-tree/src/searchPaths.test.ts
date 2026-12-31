import { describe, expect, it } from "vitest";
import { searchPaths } from "./searchPaths.ts";

describe("searchPaths", () => {
  const paths = ["README.md", "src/ui/Button.tsx"];

  it("matches a part of the path, whatever the case", () => {
    expect(searchPaths(paths, "UI/but")).toEqual(["src/ui/Button.tsx"]);
    expect(searchPaths(paths, "ui\\button")).toEqual(["src/ui/Button.tsx"]);
    expect(searchPaths(paths, "nothing")).toEqual([]);
  });

  it("gives every file without a query", () => {
    expect(searchPaths(paths, "  ")).toBe(paths);
  });
});
