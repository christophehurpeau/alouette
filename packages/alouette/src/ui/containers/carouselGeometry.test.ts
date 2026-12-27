import { describe, expect, it } from "vitest";
import {
  type SlideFrame,
  resolveNextIndex,
  resolvePreviousIndex,
  resolveSlideIndex,
  resolveSlideOffsets,
  resolveSlideVisibilities,
  resolveSlideWidth,
} from "./carouselGeometry.ts";

const slides = (count: number, width: number, gap = 16): SlideFrame[] =>
  Array.from({ length: count }, (_, index) => ({
    x: 8 + index * (width + gap),
    width,
  }));

describe("resolveSlideOffsets", () => {
  it("puts each full-width slide at the start of the viewport", () => {
    expect(resolveSlideOffsets(slides(3, 400), 400)).toEqual([0, 416, 832]);
  });

  it("stops the last slides at the end of the content", () => {
    // 5 x 200 + 4 x 16 = 1064, less the 600 in view.
    expect(resolveSlideOffsets(slides(5, 200), 600)).toEqual([
      0, 216, 432, 464, 464,
    ]);
  });

  it("does not move when every slide fits", () => {
    expect(resolveSlideOffsets(slides(2, 200), 600)).toEqual([0, 0]);
    expect(resolveSlideOffsets([], 600)).toEqual([]);
  });
});

describe("resolveSlideIndex", () => {
  const offsets = [0, 216, 432, 464, 464];

  it("is the closest slide while scrolling", () => {
    expect(
      resolveSlideIndex({ offsets, scrollOffset: 100, currentIndex: 0 }),
    ).toBe(0);
    expect(
      resolveSlideIndex({ offsets, scrollOffset: 120, currentIndex: 0 }),
    ).toBe(1);
  });

  it("is the last slide once the end is reached", () => {
    expect(
      resolveSlideIndex({ offsets, scrollOffset: 463.6, currentIndex: 1 }),
    ).toBe(4);
  });

  it("keeps the current slide where that slide put the viewport", () => {
    expect(
      resolveSlideIndex({ offsets, scrollOffset: 464, currentIndex: 3 }),
    ).toBe(3);
    expect(
      resolveSlideIndex({
        offsets: [0, 0],
        scrollOffset: 0,
        currentIndex: 0,
      }),
    ).toBe(0);
  });

  it("falls back to the closest slide when the current one is gone", () => {
    expect(
      resolveSlideIndex({
        offsets: [0, 416],
        scrollOffset: 416,
        currentIndex: 4,
      }),
    ).toBe(1);
  });
});

describe("resolveNextIndex and resolvePreviousIndex", () => {
  it("moves one slide at a time", () => {
    expect(resolveNextIndex([0, 416, 832], 0)).toBe(1);
    expect(resolvePreviousIndex([0, 416, 832], 2)).toBe(1);
  });

  it("stops at the ends", () => {
    expect(resolvePreviousIndex([0, 416, 832], 0)).toBeUndefined();
    expect(resolveNextIndex([0, 416, 832], 2)).toBeUndefined();
  });

  it("goes over the slides that share the end in one move", () => {
    const offsets = [0, 216, 432, 464, 464];
    expect(resolveNextIndex(offsets, 2)).toBe(4);
    expect(resolveNextIndex(offsets, 3)).toBeUndefined();
    expect(resolvePreviousIndex(offsets, 4)).toBe(2);
  });
});

describe("resolveSlideVisibilities", () => {
  it("tells a peeking slide from one mostly in view", () => {
    expect(
      resolveSlideVisibilities({
        frames: slides(4, 240),
        viewportWidth: 600,
        scrollOffset: 0,
      }),
    ).toEqual(["shown", "shown", "peeking", "hidden"]);
  });

  it("follows the scroll", () => {
    expect(
      resolveSlideVisibilities({
        frames: slides(3, 400),
        viewportWidth: 400,
        scrollOffset: 416,
      }),
    ).toEqual(["hidden", "shown", "hidden"]);
  });
});

describe("resolveSlideWidth", () => {
  it("resolves a percentage against the viewport", () => {
    expect(resolveSlideWidth("80%", 350)).toBe(280);
  });

  it("keeps any other width", () => {
    expect(resolveSlideWidth(280, 350)).toBe(280);
    expect(resolveSlideWidth(undefined, 350)).toBeUndefined();
  });
});
