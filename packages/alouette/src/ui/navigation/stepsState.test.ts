import { describe, expect, it } from "vitest";
import { resolveStepState, stepsCollapse } from "./stepsState.ts";

describe("resolveStepState", () => {
  it("derives the status from the position", () => {
    expect(
      [0, 1, 2].map((index) => resolveStepState({ index, currentIndex: 1 })),
    ).toEqual([
      { current: false, status: "completed", passed: true },
      { current: true, status: "current", passed: false },
      { current: false, status: "upcoming", passed: false },
    ]);
  });

  it("leaves every step upcoming when no step is current", () => {
    expect(resolveStepState({ index: 0, currentIndex: -1 })).toEqual({
      current: false,
      status: "upcoming",
      passed: false,
    });
  });

  it("keeps a step in error current, and the line through a passed one", () => {
    expect(
      resolveStepState({ index: 1, currentIndex: 1, override: "error" }),
    ).toEqual({ current: true, status: "error", passed: false });
    expect(
      resolveStepState({ index: 0, currentIndex: 1, override: "error" }),
    ).toEqual({ current: false, status: "error", passed: true });
  });

  it("completes a step ahead of the current one", () => {
    expect(
      resolveStepState({ index: 2, currentIndex: 0, override: "completed" }),
    ).toEqual({ current: false, status: "completed", passed: true });
  });
});

describe("stepsCollapse", () => {
  it("collapses at a wider screen as the steps get more numerous", () => {
    expect([2, 4, 5, 6, 7, 10].map(stepsCollapse)).toEqual([
      "sm",
      "sm",
      "md",
      "md",
      "lg",
      "lg",
    ]);
  });
});
