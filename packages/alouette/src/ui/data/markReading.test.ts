import { describe, expect, it } from "vitest";
import {
  findMarkIndex,
  findNearestMark,
  resolveTouchKind,
} from "./markReading.ts";

describe("findNearestMark", () => {
  const spans = [
    { start: 0, end: 10 },
    { start: 12, end: 14 },
    { start: 20, end: 60 },
  ];

  it("is the mark under the position", () => {
    expect(findNearestMark(13, spans)).toBe(1);
  });

  it("is the closest edge between two marks", () => {
    expect(findNearestMark(15, spans)).toBe(1);
    expect(findNearestMark(19, spans)).toBe(2);
  });

  it("is the mark at the end past the ends", () => {
    expect(findNearestMark(-5, spans)).toBe(0);
    expect(findNearestMark(200, spans)).toBe(2);
  });

  it("is none without marks", () => {
    expect(findNearestMark(5, [])).toBeUndefined();
  });
});

describe("resolveTouchKind", () => {
  it("is a tap until the finger moves", () => {
    expect(resolveTouchKind("tap", 3, -5)).toBe("tap");
  });

  it("is a slide or a scroll by the way it went first", () => {
    expect(resolveTouchKind("tap", -12, 4)).toBe("slide");
    expect(resolveTouchKind("tap", 4, 12)).toBe("scroll");
    expect(resolveTouchKind("slide", 12, 40)).toBe("slide");
    expect(resolveTouchKind("scroll", 40, 12)).toBe("scroll");
  });
});

describe("findMarkIndex", () => {
  const marks = [
    { key: "a", text: "A" },
    { key: "b", text: "B" },
  ];

  it("follows the key", () => {
    expect(findMarkIndex(marks, "b")).toBe(1);
    expect(findMarkIndex(marks.toReversed(), "b")).toBe(0);
  });

  it("is none for a mark that left, or before any", () => {
    expect(findMarkIndex(marks, "c")).toBeUndefined();
    expect(findMarkIndex(marks, undefined)).toBeUndefined();
  });
});
