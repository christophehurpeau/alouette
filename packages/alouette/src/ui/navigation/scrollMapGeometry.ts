/** The part of the content in view, as fractions of the whole content. */
export interface VisibleRange {
  start: number;
  size: number;
}

const clampFraction = (value: number): number =>
  Math.min(Math.max(value, 0), 1);

/**
 * How far along the room it has to move something of this size is: 0 at the
 * very start, 1 at the very end. Placed by it rather than by its start, a mark
 * drawn taller than its share of the track still stays inside it.
 */
export function getPosition({ start, size }: VisibleRange): number {
  return size >= 1 ? 0 : clampFraction(start / (1 - size));
}

export interface VisibleRangeParams {
  /** Height of the content above the top of the viewport; negative below it. */
  hiddenAbove: number;
  viewportHeight: number;
  contentHeight: number;
}

/** `undefined` with nothing to scroll to, or with the content out of view. */
export function getVisibleRange({
  hiddenAbove,
  viewportHeight,
  contentHeight,
}: VisibleRangeParams): VisibleRange | undefined {
  if (contentHeight <= viewportHeight) return undefined;
  const start = clampFraction(hiddenAbove / contentHeight);
  const end = clampFraction((hiddenAbove + viewportHeight) / contentHeight);
  return end > start ? { start, size: end - start } : undefined;
}

export interface FramePlacement {
  top: number;
  height: number;
}

/** Where the frame of the visible range is drawn, in px of the track. */
export function getFramePlacement(
  range: VisibleRange,
  trackHeight: number,
  minHeight: number,
): FramePlacement {
  const height = Math.min(
    Math.max(range.size * trackHeight, minHeight),
    trackHeight,
  );
  return { top: getPosition(range) * (trackHeight - height), height };
}

/** The position (see `getPosition`) that puts the top of the frame at `top`. */
export function getPositionAt(
  top: number,
  trackHeight: number,
  frameHeight: number,
): number {
  return trackHeight <= frameHeight
    ? 0
    : clampFraction(top / (trackHeight - frameHeight));
}
