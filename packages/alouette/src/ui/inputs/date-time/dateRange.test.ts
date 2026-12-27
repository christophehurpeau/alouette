import { describe, expect, it } from "vitest";
import { dayRangeState, isDateRange, orderedRange } from "./dateRange.ts";

describe("dateRange", () => {
  it("orders the two days picked", () => {
    expect(orderedRange("2026-12-20", "2026-12-10")).toEqual({
      start: "2026-12-10",
      end: "2026-12-20",
    });
  });

  it("rejects an incomplete or reversed range", () => {
    expect(isDateRange({ start: "2026-12-10", end: "2026-12-10" })).toBe(true);
    expect(isDateRange({ start: "2026-12-10", end: "" })).toBe(false);
    expect(isDateRange({ start: "2026-12-11", end: "2026-12-10" })).toBe(false);
    expect(isDateRange(null)).toBe(false);
  });

  it("closes the band at the ends of the range, of a week and of a month", () => {
    const stateOf = (
      date: string,
      column: number,
    ): ReturnType<typeof dayRangeState> =>
      dayRangeState({
        date,
        column,
        range: { start: "2026-11-26", end: "2026-12-09" },
        pickedDates: ["2026-11-26"],
      });
    expect(stateOf("2026-11-26", 3)).toEqual({
      endpoint: true,
      inRange: true,
      bandStart: true,
      bandEnd: false,
    });
    expect(stateOf("2026-11-29", 6).bandEnd).toBe(true);
    expect(stateOf("2026-11-30", 0).bandStart).toBe(true);
    expect(stateOf("2026-11-30", 0).bandEnd).toBe(true);
    expect(stateOf("2026-12-09", 2)).toEqual({
      endpoint: false,
      inRange: true,
      bandStart: false,
      bandEnd: true,
    });
    expect(stateOf("2026-12-10", 3).inRange).toBe(false);
  });
});
