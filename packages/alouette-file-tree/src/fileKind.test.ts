import { describe, expect, it } from "vitest";
import { getFileKind } from "./fileKind.ts";

describe("getFileKind", () => {
  it.each([
    ["src/ui/Button.tsx", "tsx"],
    ["src/ui/Button.stories.tsx", "test"],
    ["src/date.test.ts", "test"],
    ["src/__tests__/date.ts", "test"],
    ["src/__mocks__/fs.js", "test"],
    ["test/helpers/render.tsx", "test"],
    ["src/fixtures/user.ts", "test"],
    ["src/fixtures/user.json", "json"],
    ["src/__fixtures__/photo.png", "image"],
    ["src/latest/date.ts", "typescript"],
    ["src/tests.ts", "typescript"],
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
