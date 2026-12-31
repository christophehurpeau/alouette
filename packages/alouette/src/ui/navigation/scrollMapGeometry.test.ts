import { describe, expect, it } from "vitest";
import {
  getPosition,
  getPositionAt,
  getThumbPlacement,
  getVisibleRange,
} from "./scrollMapGeometry.ts";

describe("getVisibleRange", () => {
  it("is the share of the content in the viewport", () => {
    const range = getVisibleRange({
      hiddenAbove: 250,
      viewportHeight: 100,
      contentHeight: 1000,
    });
    expect(range?.start).toBe(0.25);
    expect(range?.size).toBeCloseTo(0.1);
  });

  it("leaves out what the page shows around the content", () => {
    const viewport = { viewportHeight: 100, contentHeight: 1000 };
    // 40px of header above it, then 40px of footer below it.
    expect(getVisibleRange({ hiddenAbove: -40, ...viewport })).toEqual({
      start: 0,
      size: 0.06,
    });
    const atEnd = getVisibleRange({ hiddenAbove: 940, ...viewport });
    expect(atEnd?.start).toBe(0.94);
    expect(atEnd?.size).toBeCloseTo(0.06);
  });

  it("is nothing when the content fits or is out of view", () => {
    expect(
      getVisibleRange({
        hiddenAbove: 0,
        viewportHeight: 100,
        contentHeight: 100,
      }),
    ).toBeUndefined();
    expect(
      getVisibleRange({
        hiddenAbove: 1200,
        viewportHeight: 100,
        contentHeight: 1000,
      }),
    ).toBeUndefined();
  });
});

describe("getPosition", () => {
  it("goes from 0 at the start to 1 at the end", () => {
    expect(getPosition({ start: 0, size: 0.2 })).toBe(0);
    expect(getPosition({ start: 0.4, size: 0.2 })).toBeCloseTo(0.5);
    expect(getPosition({ start: 0.8, size: 0.2 })).toBeCloseTo(1);
  });

  it("stays at the start for what covers everything", () => {
    expect(getPosition({ start: 0, size: 1 })).toBe(0);
  });
});

describe("getThumbPlacement", () => {
  it("is drawn to scale", () => {
    const { top, height } = getThumbPlacement(
      { start: 0.25, size: 0.5 },
      200,
      24,
    );
    expect(top).toBeCloseTo(50);
    expect(height).toBe(100);
  });

  it("keeps its minimum height inside the track", () => {
    const { top, height } = getThumbPlacement(
      { start: 0.99, size: 0.01 },
      200,
      24,
    );
    expect(height).toBe(24);
    expect(top).toBeCloseTo(176);
  });
});

describe("getPositionAt", () => {
  it("reverses the placement of the thumb", () => {
    expect(getPositionAt(88, 200, 24)).toBe(0.5);
  });

  it("stops at both ends", () => {
    expect(getPositionAt(-10, 200, 24)).toBe(0);
    expect(getPositionAt(500, 200, 24)).toBe(1);
    expect(getPositionAt(10, 20, 24)).toBe(0);
  });
});
