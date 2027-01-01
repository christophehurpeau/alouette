import { describe, expect, test } from "vitest";
import { resolveRovingIndex } from "../selection/rovingStep.ts";
import { leavesTextField, resolveToolbarStep } from "./toolbarKeys.ts";

describe("resolveToolbarStep", () => {
  test("a horizontal bar moves on Left / Right and leaves Up / Down", () => {
    expect(resolveToolbarStep("ArrowRight", "horizontal")).toBe(1);
    expect(resolveToolbarStep("ArrowLeft", "horizontal")).toBe(-1);
    expect(resolveToolbarStep("ArrowDown", "horizontal")).toBeUndefined();
    expect(resolveToolbarStep("ArrowUp", "horizontal")).toBeUndefined();
  });

  test("a vertical bar moves on Up / Down and leaves Left / Right", () => {
    expect(resolveToolbarStep("ArrowDown", "vertical")).toBe(1);
    expect(resolveToolbarStep("ArrowUp", "vertical")).toBe(-1);
    expect(resolveToolbarStep("ArrowRight", "vertical")).toBeUndefined();
    expect(resolveToolbarStep("ArrowLeft", "vertical")).toBeUndefined();
  });

  test("Home and End reach the ends in both orientations", () => {
    expect(resolveToolbarStep("Home", "horizontal")).toBe("first");
    expect(resolveToolbarStep("End", "vertical")).toBe("last");
  });
});

describe("resolveRovingIndex", () => {
  test("wraps past both ends", () => {
    expect(resolveRovingIndex(1, 2, 3)).toBe(0);
    expect(resolveRovingIndex(-1, 0, 3)).toBe(2);
    expect(resolveRovingIndex(1, 0, 3)).toBe(1);
  });

  test("jumps to the ends", () => {
    expect(resolveRovingIndex("first", 2, 3)).toBe(0);
    expect(resolveRovingIndex("last", 0, 3)).toBe(2);
  });
});

describe("leavesTextField", () => {
  const caretAt = (start: number, end = start) => ({
    value: "main",
    selectionStart: start,
    selectionEnd: end,
  });

  test("leaves only from the end of the text the step points to", () => {
    expect(leavesTextField(1, caretAt(4))).toBe(true);
    expect(leavesTextField(1, caretAt(3))).toBe(false);
    expect(leavesTextField(1, caretAt(0))).toBe(false);
    expect(leavesTextField(-1, caretAt(0))).toBe(true);
    expect(leavesTextField(-1, caretAt(4))).toBe(false);
  });

  test("a selected text collapses first", () => {
    expect(leavesTextField(1, caretAt(0, 4))).toBe(false);
    expect(leavesTextField(-1, caretAt(0, 4))).toBe(false);
  });

  test("Home and End stay in the field", () => {
    expect(leavesTextField("first", caretAt(0))).toBe(false);
    expect(leavesTextField("last", caretAt(4))).toBe(false);
  });

  test("an unreadable caret never holds the focus", () => {
    const caret = { value: "12", selectionStart: null, selectionEnd: null };
    expect(leavesTextField(1, caret)).toBe(true);
    expect(leavesTextField(-1, caret)).toBe(true);
  });
});
