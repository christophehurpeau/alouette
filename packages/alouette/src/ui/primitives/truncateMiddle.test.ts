import { describe, expect, it } from "vitest";
import { truncateMiddle } from "./truncateMiddle.ts";

// One unit per character, the ellipsis included.
const measure = (candidate: string): number => candidate.length;
const countGraphemes = (candidate: string): number =>
  [...new Intl.Segmenter().segment(candidate)].length;

describe("truncateMiddle", () => {
  it("keeps a text that fits", () => {
    expect(truncateMiddle("owner/repository", 16, measure)).toBe(
      "owner/repository",
    );
  });

  it("keeps as many characters as fit, split evenly between both ends", () => {
    expect(truncateMiddle("owner/repository", 9, measure)).toBe("owne…tory");
    expect(truncateMiddle("owner/repository", 10, measure)).toBe("owner…tory");
  });

  it("never splits an emoji", () => {
    expect(truncateMiddle("a👨‍👩‍👧b👨‍👩‍👧c", 3, countGraphemes)).toBe("a…c");
  });

  it("falls back to the ellipsis alone", () => {
    expect(truncateMiddle("owner/repository", 1, measure)).toBe("…");
    expect(truncateMiddle("owner/repository", 0, measure)).toBe("…");
  });
});
