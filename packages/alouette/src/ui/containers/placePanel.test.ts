import { describe, expect, it } from "vitest";
import { type EdgeRect, placePanel } from "./placePanel.ts";

const bounds: EdgeRect = { left: 8, top: 8, right: 792, bottom: 592 };
const panel = { width: 220, height: 200 };

function pointAt(x: number, y: number): EdgeRect {
  return { left: x, top: y, right: x, bottom: y };
}

describe("placePanel", () => {
  it("opens below and to the right of a point with room", () => {
    expect(placePanel({ anchor: pointAt(100, 50), panel, bounds })).toEqual({
      left: 100,
      top: 50,
    });
  });

  it("flips to the left of a point near the right edge", () => {
    expect(placePanel({ anchor: pointAt(700, 50), panel, bounds })).toEqual({
      left: 480,
      top: 50,
    });
  });

  it("flips above a point near the bottom edge", () => {
    expect(placePanel({ anchor: pointAt(100, 500), panel, bounds })).toEqual({
      left: 100,
      top: 300,
    });
  });

  it("clears both edges of a rect, its left edge lined up", () => {
    const row: EdgeRect = { left: 100, top: 460, right: 500, bottom: 504 };
    expect(placePanel({ anchor: row, panel, bounds })).toEqual({
      left: 100,
      top: 260,
    });
  });

  it("slides inside the bounds when neither side holds the panel", () => {
    expect(
      placePanel({
        anchor: pointAt(160, 300),
        panel: { width: 220, height: 500 },
        bounds: { left: 8, top: 8, right: 312, bottom: 592 },
      }),
    ).toEqual({ left: 92, top: 92 });
  });

  it("starts at the bounds when the panel is larger than them", () => {
    expect(
      placePanel({
        anchor: pointAt(160, 300),
        panel: { width: 400, height: 900 },
        bounds: { left: 8, top: 8, right: 312, bottom: 592 },
      }),
    ).toEqual({ left: 8, top: 8 });
  });
});
