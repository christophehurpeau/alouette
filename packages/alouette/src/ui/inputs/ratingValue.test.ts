import { describe, expect, it } from "vitest";
import { getRatingLabel, getStarFill, listStars } from "./ratingValue.ts";

const fillsOf = (value: number): string[] =>
  listStars(5).map((star) => getStarFill(value, star));

describe("getStarFill", () => {
  it("fills the stars up to a whole score", () => {
    expect(fillsOf(3)).toEqual(["full", "full", "full", "empty", "empty"]);
  });

  it("halves the star a fraction falls in", () => {
    expect(fillsOf(3.5)).toEqual(["full", "full", "full", "half", "empty"]);
  });

  it("rounds to the nearest half", () => {
    expect(fillsOf(4.2)[4]).toBe("empty");
    expect(fillsOf(4.25)[4]).toBe("half");
    expect(fillsOf(4.74)[4]).toBe("half");
    expect(fillsOf(4.75)[4]).toBe("full");
  });

  it("leaves every star empty at zero, and fills them all past the maximum", () => {
    expect(new Set(fillsOf(0))).toEqual(new Set(["empty"]));
    expect(new Set(fillsOf(7))).toEqual(new Set(["full"]));
  });
});

describe("getRatingLabel", () => {
  it("speaks one decimal at most", () => {
    expect(getRatingLabel(4, 5)).toBe("4 out of 5");
    expect(getRatingLabel(4.5, 5)).toBe("4.5 out of 5");
    expect(getRatingLabel(13 / 3, 5)).toBe("4.3 out of 5");
  });
});
