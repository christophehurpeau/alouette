import { describe, expect, it } from "vitest";
import type { LineType } from "./lineTypes.ts";
import { isLineType, linePrefix, stripLinePrefix } from "./lineTypes.ts";

describe("stripLinePrefix", () => {
  it("leaves the bare content of any line type", () => {
    expect(stripLinePrefix("## Title")).toBe("Title");
    expect(stripLinePrefix("- [x] done")).toBe("done");
    expect(stripLinePrefix("- item")).toBe("item");
    expect(stripLinePrefix("12. item")).toBe("item");
    expect(stripLinePrefix(">> quoted")).toBe("quoted");
    expect(stripLinePrefix("---")).toBe("");
    expect(stripLinePrefix("plain")).toBe("plain");
  });
});

describe("isLineType", () => {
  const types: LineType[] = ["h1", "h2", "h3", "ol", "quote", "task", "ul"];

  it.each(types)("recognizes the prefix of %s, and no other type", (type) => {
    const line = `${linePrefix(type, 0)}text`;
    expect(types.filter((candidate) => isLineType(line, candidate))).toEqual([
      type,
    ]);
    expect(stripLinePrefix(line)).toBe("text");
  });
});
