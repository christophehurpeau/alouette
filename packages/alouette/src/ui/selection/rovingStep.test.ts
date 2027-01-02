import { describe, expect, it } from "vitest";
import { resolveClampedIndex, resolveRovingIndex } from "./rovingStep.ts";

describe("resolveRovingIndex", () => {
  it("wraps past the ends", () => {
    expect(resolveRovingIndex(1, 2, 3)).toBe(0);
    expect(resolveRovingIndex(-1, 0, 3)).toBe(2);
  });
});

describe("resolveClampedIndex", () => {
  it("moves one step and stops at the ends", () => {
    expect(resolveClampedIndex(1, 0, 3)).toBe(1);
    expect(resolveClampedIndex(1, 2, 3)).toBe(2);
    expect(resolveClampedIndex(-1, 0, 3)).toBe(0);
  });

  it("goes to an end", () => {
    expect(resolveClampedIndex("first", 2, 3)).toBe(0);
    expect(resolveClampedIndex("last", 0, 3)).toBe(2);
  });
});
