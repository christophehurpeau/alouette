import { describe, expect, it } from "vitest";
import { computeValueTicks } from "./valueTicks.ts";

describe("computeValueTicks", () => {
  it.each([
    [1, [0, 1]],
    [3, [0, 1, 2, 3]],
    [9, [0, 5, 10]],
    [20, [0, 5, 10, 15, 20]],
    [125, [0, 50, 100, 150]],
    [23_456, [0, 10_000, 20_000, 30_000]],
  ])("holds %d in round whole steps", (value, ticks) => {
    expect(computeValueTicks([0, value], String)).toEqual(ticks);
  });

  it("takes decimal steps for decimal values, without drift", () => {
    expect(computeValueTicks([0.25, 0.7], String)).toEqual([
      0, 0.2, 0.4, 0.6, 0.8,
    ]);
    expect(computeValueTicks([1.2e-4], String)).toEqual([
      0, 5e-5, 1e-4, 1.5e-4,
    ]);
  });

  it("holds a line without taking its decimals for steps", () => {
    expect(computeValueTicks([1, 2], String, [1.5])).toEqual([0, 1, 2]);
    expect(computeValueTicks([9], String, [12.5])).toEqual([0, 5, 10, 15]);
  });

  it("gives an axis to values that are all zero, or missing", () => {
    expect(computeValueTicks([0, 0], String)).toEqual([0, 1]);
    expect(computeValueTicks([], String)).toEqual([0, 1]);
    expect(computeValueTicks([-3, Number.NaN], String)).toEqual([0, 1]);
  });

  it("widens the step until no two ticks read the same", () => {
    const ticks = computeValueTicks(
      [1.4],
      (value) => `${Math.round(value)} GB`,
    );
    expect(ticks).toEqual([0, 1, 2]);
  });

  it("keeps the first step for a text that never changes", () => {
    expect(computeValueTicks([9], () => "")).toEqual([0, 5, 10]);
  });

  it("holds very large values", () => {
    const ticks = computeValueTicks([5.7e15], String);
    expect(ticks.at(-1)).toBe(6e15);
  });
});
