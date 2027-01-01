import { describe, expect, it } from "vitest";
import { fullBarShare, layOutBreakdown } from "./breakdownParts.ts";

function partsOf(...values: number[]): { value: number }[] {
  return values.map((value) => ({ value }));
}

function sharesOf(values: number[], max?: number): number[] {
  return layOutBreakdown(partsOf(...values), max).drawnParts.map(
    ({ share }) => share,
  );
}

describe("layOutBreakdown", () => {
  it("fills the bar with the parts", () => {
    expect(sharesOf([50, 30, 20])).toEqual([500, 300, 200]);
    expect(layOutBreakdown(partsOf(50, 30, 20)).restShare).toBe(0);
  });

  it("fills the bar with values adding up to less than 1", () => {
    expect(sharesOf([0.03, 0.01])).toEqual([750, 250]);
  });

  it("leaves out the parts that have nothing to draw", () => {
    const parts = partsOf(0, 3, -2, Number.NaN, Number.POSITIVE_INFINITY, 1);
    const { drawnParts } = layOutBreakdown(parts);
    expect(drawnParts.map(({ part }) => part)).toEqual([parts[1], parts[5]]);
    expect(drawnParts.map(({ share }) => share)).toEqual([750, 250]);
  });

  it("leaves the rest of max empty", () => {
    expect(sharesOf([30, 20], 100)).toEqual([300, 200]);
    expect(layOutBreakdown(partsOf(30, 20), 100).restShare).toBe(500);
  });

  it("stops at the end of the bar when the parts exceed max", () => {
    expect(sharesOf([150, 50], 100)).toEqual([750, 250]);
    expect(layOutBreakdown(partsOf(150, 50), 100).restShare).toBe(0);
  });

  it("is empty without a part, whatever max", () => {
    for (const max of [undefined, 0, 100, Number.NaN]) {
      expect(layOutBreakdown(partsOf(0), max)).toEqual({
        drawnParts: [],
        restShare: fullBarShare,
        joined: false,
      });
    }
  });

  it("joins the parts past 40, empty ones not counted", () => {
    const fortyParts = Array.from({ length: 40 }, () => 1);
    expect(layOutBreakdown(partsOf(...fortyParts, 0)).joined).toBe(false);
    expect(layOutBreakdown(partsOf(...fortyParts, 1)).joined).toBe(true);
  });
});
