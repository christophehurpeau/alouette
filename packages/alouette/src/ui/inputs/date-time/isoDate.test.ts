import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  isDateAvailable,
  isIsoDate,
  localToday,
  monthWeeks,
  withYear,
} from "./isoDate.ts";

describe("isoDate", () => {
  it.each(["2026-12-27", "2024-02-29"])("accepts %s", (date) => {
    expect(isIsoDate(date)).toBe(true);
  });

  it.each(["", null, undefined, "2026-02-29", "2026-13-01", "27/12/2026"])(
    "rejects %s",
    (date) => {
      expect(isIsoDate(date)).toBe(false);
    },
  );

  it("adds days across months, years and a clock change", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30");
    expect(addDays("2024-03-01", -1)).toBe("2024-02-29");
  });

  it("adds months, ending on the last day of a shorter one", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
    expect(withYear("2024-02-29", 2026)).toBe("2026-02-28");
  });

  it("reads today in the user's own time zone", () => {
    expect(localToday(new Date(2026, 11, 27, 23, 59))).toBe("2026-12-27");
  });

  it("lays a month out over six weeks from the first day of the week", () => {
    const mondayFirst = monthWeeks("2026-12-27", 1);
    expect(mondayFirst).toHaveLength(6);
    expect(mondayFirst[0]).toEqual([
      null,
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
    expect(monthWeeks("2026-12-27", 0)[0]![2]).toBe("2026-12-01");
    expect(mondayFirst.flat().filter(Boolean)).toHaveLength(31);
  });

  it("applies the bounds, included, and the disabled dates", () => {
    const rules = {
      min: "2026-12-10",
      max: "2026-12-20",
      isDateDisabled: (date: string) => date === "2026-12-15",
    };
    expect(isDateAvailable("2026-12-10", rules)).toBe(true);
    expect(isDateAvailable("2026-12-20", rules)).toBe(true);
    expect(isDateAvailable("2026-12-09", rules)).toBe(false);
    expect(isDateAvailable("2026-12-15", rules)).toBe(false);
  });
});
