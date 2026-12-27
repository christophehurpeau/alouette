import { describe, expect, it } from "vitest";
import {
  clampTime,
  isHourAvailable,
  isIsoTime,
  isTimeAvailable,
  minuteOptions,
} from "./isoTime.ts";

describe("isoTime", () => {
  it("accepts a time of day only", () => {
    expect(isIsoTime("23:59")).toBe(true);
    expect(isIsoTime("24:00")).toBe(false);
    expect(isIsoTime("9:00")).toBe(false);
    expect(isIsoTime("")).toBe(false);
  });

  it("applies the bounds, included", () => {
    const rules = { min: "09:30", max: "18:00" };
    expect(isTimeAvailable("09:30", rules)).toBe(true);
    expect(isTimeAvailable("18:01", rules)).toBe(false);
    expect(clampTime("09:00", rules)).toBe("09:30");
    expect(isHourAvailable(9, rules)).toBe(true);
    expect(isHourAvailable(8, rules)).toBe(false);
    expect(isHourAvailable(18, rules)).toBe(true);
    expect(isHourAvailable(19, rules)).toBe(false);
  });

  it("lists the minutes of a step, keeping a current one off it", () => {
    expect(minuteOptions(15, undefined)).toEqual([0, 15, 30, 45]);
    expect(minuteOptions(15, 37)).toEqual([0, 15, 30, 37, 45]);
  });
});
