/** The edges of a box, in viewport coordinates (the window's on native). */
export interface EdgeRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface PlacePanelParams {
  /** A point is a rect whose opposite edges are equal. */
  anchor: EdgeRect;
  panel: { width: number; height: number };
  /** What the panel must stay inside of. */
  bounds: EdgeRect;
}

interface PlaceOnAxisParams {
  preferredStart: number;
  flippedStart: number;
  size: number;
  boundsStart: number;
  boundsEnd: number;
}

function placeOnAxis({
  preferredStart,
  flippedStart,
  size,
  boundsStart,
  boundsEnd,
}: PlaceOnAxisParams): number {
  const fits = (start: number): boolean =>
    start >= boundsStart && start + size <= boundsEnd;
  if (fits(preferredStart)) return preferredStart;
  if (fits(flippedStart)) return flippedStart;
  return Math.max(boundsStart, Math.min(preferredStart, boundsEnd - size));
}

/**
 * Where a panel opens from a rect, as a desktop context menu does: below it
 * and towards the right, flipped above it or towards the left where it would
 * cross an edge, and slid inside the bounds when neither side holds it.
 */
export function placePanel({ anchor, panel, bounds }: PlacePanelParams): {
  left: number;
  top: number;
} {
  return {
    left: placeOnAxis({
      preferredStart: anchor.left,
      flippedStart: anchor.right - panel.width,
      size: panel.width,
      boundsStart: bounds.left,
      boundsEnd: bounds.right,
    }),
    top: placeOnAxis({
      preferredStart: anchor.bottom,
      flippedStart: anchor.top - panel.height,
      size: panel.height,
      boundsStart: bounds.top,
      boundsEnd: bounds.bottom,
    }),
  };
}
