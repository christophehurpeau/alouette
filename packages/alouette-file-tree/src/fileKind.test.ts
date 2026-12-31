import { describe, expect, it } from "vitest";
import { getFileKind } from "./fileKind.ts";

describe("getFileKind", () => {
  it.each([
    ["src/ui/Button.tsx", "tsx"],
    ["src/ui/Button.stories.tsx", "test"],
    ["src/date.test.ts", "test"],
    ["photo.PNG", "image"],
    ["package.json", "package"],
    ["pnpm-lock.yaml", "lock"],
    ["Cargo.lock", "lock"],
    [".gitignore", "config"],
    ["Makefile", "file"],
    ["notes.constructor", "file"],
  ])("%s is %s", (path, kind) => {
    expect(getFileKind(path)).toBe(kind);
  });
});
