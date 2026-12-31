import { describe, expect, it } from "vitest";
import {
  clampSplitPaneSize,
  sizeFromDrag,
  sizeFromKey,
  toggleSplitPaneSize,
} from "./splitPaneSize.ts";

const bounds = { min: 20, max: 70 };

describe("clampSplitPaneSize", () => {
  it.each([
    [10, 20],
    [20, 20],
    [45, 45],
    [70, 70],
    [95, 70],
    [33.333_333, 33.33],
  ])("%d becomes %d", (size, expected) => {
    expect(clampSplitPaneSize(size, bounds)).toBe(expected);
  });
});

describe("sizeFromDrag", () => {
  it.each([
    ["forward", 100, 50],
    ["backward", -50, 35],
    ["past max", 900, 70],
    ["past min", -900, 20],
  ])("%s", (_, distancePx, expected) => {
    expect(
      sizeFromDrag({ ...bounds, startSize: 40, distancePx, containerPx: 1000 }),
    ).toBe(expected);
  });

  it("keeps the size while the container is not measured", () => {
    expect(
      sizeFromDrag({
        ...bounds,
        startSize: 40,
        distancePx: 80,
        containerPx: 0,
      }),
    ).toBe(40);
  });
});

describe("toggleSplitPaneSize", () => {
  it("folds to min", () => {
    expect(toggleSplitPaneSize({ ...bounds, size: 40, restoredSize: 40 })).toBe(
      20,
    );
  });

  it("comes back from min, within the bounds", () => {
    expect(toggleSplitPaneSize({ ...bounds, size: 20, restoredSize: 40 })).toBe(
      40,
    );
    expect(toggleSplitPaneSize({ ...bounds, size: 20, restoredSize: 90 })).toBe(
      70,
    );
  });
});

describe("sizeFromKey", () => {
  const params = { ...bounds, size: 40, restoredSize: 40 };

  it.each([
    ["horizontal", "ArrowLeft", 35],
    ["horizontal", "ArrowRight", 45],
    ["horizontal", "ArrowUp", undefined],
    ["horizontal", "ArrowDown", undefined],
    ["vertical", "ArrowUp", 35],
    ["vertical", "ArrowDown", 45],
    ["vertical", "ArrowLeft", undefined],
    ["vertical", "ArrowRight", undefined],
    ["horizontal", "Home", 20],
    ["horizontal", "End", 70],
    ["horizontal", "Enter", 20],
    ["horizontal", "Tab", undefined],
  ] as const)("%s %s", (orientation, key, expected) => {
    expect(sizeFromKey({ ...params, orientation, key })).toBe(expected);
  });

  it("stops at the bounds", () => {
    expect(
      sizeFromKey({
        ...params,
        size: 22,
        orientation: "horizontal",
        key: "ArrowLeft",
      }),
    ).toBe(20);
  });
});
