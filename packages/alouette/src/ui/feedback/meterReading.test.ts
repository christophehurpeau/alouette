import { describe, expect, it } from "vitest";
import {
  type MeterThresholds,
  getMeterRatio,
  getMeterStatus,
  getSegmentPercent,
} from "./meterReading.ts";

describe("getMeterRatio", () => {
  it("is the share of the range covered", () => {
    expect(getMeterRatio({ value: 42, min: 0, max: 100 })).toBe(0.42);
    expect(getMeterRatio({ value: 15, min: 10, max: 20 })).toBe(0.5);
    expect(getMeterRatio({ value: 0, min: -10, max: 10 })).toBe(0.5);
  });

  it("clamps a value out of the range", () => {
    expect(getMeterRatio({ value: 140, min: 0, max: 100 })).toBe(1);
    expect(getMeterRatio({ value: -20, min: 0, max: 100 })).toBe(0);
  });

  it("is empty for an empty or inverted range", () => {
    expect(getMeterRatio({ value: 5, min: 5, max: 5 })).toBe(0);
    expect(getMeterRatio({ value: 5, min: 10, max: 0 })).toBe(0);
  });
});

describe("getMeterStatus", () => {
  const statusesOf = (
    thresholds: MeterThresholds,
    values: number[],
  ): (string | undefined)[] =>
    values.map((value) =>
      getMeterStatus({ value, min: 0, max: 100, ...thresholds }),
    );

  it("judges nothing without low nor high", () => {
    expect(statusesOf({}, [0, 100])).toEqual([undefined, undefined]);
    expect(statusesOf({ optimum: 0 }, [100])).toEqual([undefined]);
  });

  it("worsens upward when the optimum is low, bounds included in the better region", () => {
    expect(
      statusesOf({ low: 70, high: 90, optimum: 0 }, [0, 70, 71, 90, 91, 100]),
    ).toEqual(["success", "success", "warning", "warning", "danger", "danger"]);
  });

  it("worsens downward when the optimum is high", () => {
    expect(
      statusesOf({ low: 20, high: 50, optimum: 100 }, [100, 50, 49, 20, 19, 0]),
    ).toEqual(["success", "success", "warning", "warning", "danger", "danger"]);
  });

  it("warns on both sides of an optimum in the middle", () => {
    expect(
      statusesOf({ low: 30, high: 60, optimum: 45 }, [29, 30, 60, 61]),
    ).toEqual(["warning", "success", "success", "warning"]);
  });

  it("defaults the optimum to the middle of the range", () => {
    expect(statusesOf({ low: 70, high: 90 }, [40, 80, 95])).toEqual([
      "success",
      "warning",
      "danger",
    ]);
  });

  it("has two regions with a single threshold", () => {
    expect(statusesOf({ high: 80 }, [80, 81])).toEqual(["success", "warning"]);
    expect(statusesOf({ low: 20 }, [19, 20])).toEqual(["warning", "success"]);
  });

  it("judges a value out of the range as its nearest bound", () => {
    expect(statusesOf({ low: 70, high: 90, optimum: 0 }, [-20, 140])).toEqual([
      "success",
      "danger",
    ]);
  });
});

describe("getSegmentPercent", () => {
  const segmentsOf = (ratio: number, segments: number): number[] =>
    Array.from({ length: segments }, (_, index) =>
      Math.round(getSegmentPercent(ratio, segments, index)),
    );

  it("fills the segments up to the reading", () => {
    expect(segmentsOf(0, 4)).toEqual([0, 0, 0, 0]);
    expect(segmentsOf(0.5, 4)).toEqual([100, 100, 0, 0]);
    expect(segmentsOf(1, 4)).toEqual([100, 100, 100, 100]);
  });

  it("fills in part the segment a reading stops in", () => {
    expect(segmentsOf(0.42, 5)).toEqual([100, 100, 10, 0, 0]);
  });
});
