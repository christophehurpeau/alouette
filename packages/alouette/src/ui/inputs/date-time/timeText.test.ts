import { describe, expect, it } from "vitest";
import { createTimeTextFormat } from "./timeText.ts";

describe("timeText", () => {
  it("follows the hour cycle of the locale, unless forced", () => {
    expect(createTimeTextFormat("fr-FR").hourCycle).toBe("h23");
    expect(createTimeTextFormat("en-US").hourCycle).toBe("h12");
    expect(createTimeTextFormat("en-US", "h23").format("14:30")).toBe("14:30");
    expect(createTimeTextFormat("fr-FR", "h12").format("14:30")).toBe(
      "2:30 PM",
    );
  });

  it.each([
    ["en-US", "00:05", "12:05 AM"],
    ["en-US", "12:00", "12:00 PM"],
    ["en-US", "14:30", "2:30 PM"],
    ["ko-KR", "14:30", "오후 2:30"],
    ["fr-FR", "14:30", "14:30"],
  ])("writes and reads a time in %s", (locale, time, text) => {
    const format = createTimeTextFormat(locale);
    expect(format.format(time)).toBe(text);
    expect(format.parse(text)).toBe(time);
  });

  it.each([
    ["9", "09:00"],
    ["9:05", "09:05"],
    ["14h30", "14:30"],
    ["14 h 30", "14:30"],
    ["14h", "14:00"],
    ["14.30", "14:30"],
    ["930", "09:30"],
    ["1430", "14:30"],
    ["2:30 pm", "14:30"],
    ["2:30p.m.", "14:30"],
    ["12am", "00:00"],
  ])("reads %s", (text, time) => {
    expect(createTimeTextFormat("fr-FR").parse(text)).toBe(time);
    expect(createTimeTextFormat("en-US").parse(text)).toBe(time);
  });

  it.each(["", "25:00", "9:60", "13 pm", "0 am", "noon", "12345"])(
    "rejects %j",
    (text) => {
      expect(createTimeTextFormat("en-US").parse(text)).toBeNull();
    },
  );
});
