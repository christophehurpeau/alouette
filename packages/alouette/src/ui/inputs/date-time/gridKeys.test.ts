import { describe, expect, it } from "vitest";
import { moveDate } from "./calendarKeys.ts";
import { moveOption } from "./optionKeys.ts";

describe("moveDate", () => {
  it.each([
    ["ArrowLeft", false, "2026-12-30"],
    ["ArrowRight", false, "2027-01-01"],
    ["ArrowUp", false, "2026-12-24"],
    ["ArrowDown", false, "2027-01-07"],
    ["Home", false, "2026-12-28"],
    ["End", false, "2027-01-03"],
    ["PageUp", false, "2026-11-30"],
    ["PageDown", false, "2027-01-31"],
    ["PageUp", true, "2025-12-31"],
    ["PageDown", true, "2027-12-31"],
  ] as const)("%s (shift: %s) moves to %s", (key, shiftKey, expected) => {
    expect(
      moveDate({ date: "2026-12-31", key, shiftKey, weekStartsOn: 1 }),
    ).toBe(expected);
  });
});

describe("moveOption", () => {
  const enabled = [false, true, false, true, true, false];

  it("skips the disabled options of a list", () => {
    const move = (
      index: number,
      key: Parameters<typeof moveOption>[0]["key"],
    ) => moveOption({ enabled, index, key, columns: 1 });
    expect(move(1, "ArrowDown")).toBe(3);
    expect(move(3, "ArrowUp")).toBe(1);
    expect(move(4, "ArrowDown")).toBe(4);
    expect(move(1, "ArrowUp")).toBe(1);
    expect(move(3, "ArrowRight")).toBe(3);
    expect(move(3, "Home")).toBe(1);
    expect(move(1, "End")).toBe(4);
  });

  it("moves by row in a grid", () => {
    expect(
      moveOption({ enabled, index: 1, key: "ArrowDown", columns: 3 }),
    ).toBe(4);
    expect(
      moveOption({ enabled, index: 3, key: "ArrowRight", columns: 3 }),
    ).toBe(4);
  });
});
