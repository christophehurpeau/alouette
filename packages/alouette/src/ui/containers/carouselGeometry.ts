/** A slide's box along the scrolled content, in px. */
export interface SlideFrame {
  x: number;
  width: number;
}

/**
 * How much of a slide the viewport shows: `shown` from half of it, `peeking`
 * below that.
 */
export type SlideVisibility = "hidden" | "peeking" | "shown";

/**
 * Padding of the scrolled content, in px, given back by a negative margin: the
 * room a slide's shadow and focus ring need, a scroll container clipping them.
 * The `xs` of `carouselVariants`.
 */
export const slidesBleedPx = 8;

// Boxes and scroll offsets are rounded on their own to device pixels.
const tolerancePx = 1;

/**
 * Scroll offset that brings each slide to the start of the viewport. The last
 * slides share the offset of the end of the content when several fit in view.
 */
export function resolveSlideOffsets(
  frames: readonly SlideFrame[],
  viewportWidth: number,
): number[] {
  const first = frames[0];
  const last = frames.at(-1);
  if (!first || !last) return [];
  const maxOffset = Math.max(0, last.x + last.width - first.x - viewportWidth);
  return frames.map((frame) => Math.min(frame.x - first.x, maxOffset));
}

function isSameOffset(offset: number, other: number): boolean {
  return Math.abs(offset - other) <= tolerancePx;
}

/**
 * The slide the viewport is on: the closest one, and the last one once the end
 * is reached, so that an app can tell. `currentIndex` wins as long as the
 * viewport is where that slide put it.
 */
export function resolveSlideIndex({
  offsets,
  scrollOffset,
  currentIndex,
}: {
  offsets: readonly number[];
  scrollOffset: number;
  currentIndex: number;
}): number {
  const currentOffset = offsets[currentIndex];
  if (
    currentOffset !== undefined &&
    isSameOffset(currentOffset, scrollOffset)
  ) {
    return currentIndex;
  }
  let closestIndex = 0;
  let closestDistance = Infinity;
  for (const [index, offset] of offsets.entries()) {
    const distance = Math.abs(offset - scrollOffset);
    if (distance <= closestDistance) {
      closestIndex = index;
      closestDistance = distance;
    }
  }
  return closestIndex;
}

/** `undefined` once the end is reached. */
export function resolveNextIndex(
  offsets: readonly number[],
  index: number,
): number | undefined {
  const offset = offsets[index] ?? 0;
  const next = offsets.find((other) => other > offset + tolerancePx);
  if (next === undefined) return undefined;
  return offsets.findLastIndex((other) => isSameOffset(other, next));
}

/** `undefined` at the start. */
export function resolvePreviousIndex(
  offsets: readonly number[],
  index: number,
): number | undefined {
  const offset = offsets[index] ?? 0;
  const previousIndex = offsets.findLastIndex(
    (other) => other < offset - tolerancePx,
  );
  return previousIndex === -1 ? undefined : previousIndex;
}

export function resolveSlideVisibilities({
  frames,
  viewportWidth,
  scrollOffset,
}: {
  frames: readonly SlideFrame[];
  viewportWidth: number;
  scrollOffset: number;
}): SlideVisibility[] {
  const start = (frames[0]?.x ?? 0) + scrollOffset;
  return frames.map(({ x, width }) => {
    const visibleWidth =
      Math.min(x + width, start + viewportWidth) - Math.max(x, start);
    if (visibleWidth <= tolerancePx) return "hidden";
    return visibleWidth >= width / 2 - tolerancePx ? "shown" : "peeking";
  });
}

/**
 * A slide's width in px. A percentage is one of the viewport on web, but on
 * native the parent of a slide is the scrolled content, as wide as its slides.
 */
export function resolveSlideWidth<TWidth>(
  width: TWidth,
  viewportWidth: number,
): TWidth | number {
  if (typeof width !== "string" || !width.endsWith("%")) return width;
  return (Number.parseFloat(width) / 100) * viewportWidth;
}
