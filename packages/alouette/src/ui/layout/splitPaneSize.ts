export type SplitPaneOrientation = "horizontal" | "vertical";

export interface SplitPaneBounds {
  min: number;
  max: number;
}

/** What an arrow key, or a screen reader's increment, adds to the size. */
export const splitPaneSizeStep = 5;

/**
 * The size, a percentage, within its bounds. Kept to two decimals, a tenth of a
 * pixel on a 1000px container: the app stores the value.
 */
export function clampSplitPaneSize(
  size: number,
  { min, max }: SplitPaneBounds,
): number {
  const bounded = Math.max(min, Math.min(max, size));
  return Math.round(bounded * 100) / 100;
}

export interface SplitPaneDragParams extends SplitPaneBounds {
  startSize: number;
  /** How far the pointer went along the axis since it went down, in pixels. */
  distancePx: number;
  /** The container's length along the axis, 0 until it is measured. */
  containerPx: number;
}

export function sizeFromDrag({
  startSize,
  distancePx,
  containerPx,
  ...bounds
}: SplitPaneDragParams): number {
  if (containerPx <= 0) return startSize;
  return clampSplitPaneSize(
    startSize + (distancePx / containerPx) * 100,
    bounds,
  );
}

export interface SplitPaneToggleParams extends SplitPaneBounds {
  size: number;
  /** The size to come back to once at `min`. */
  restoredSize: number;
}

/** The first pane folded down to `min`, or brought back from it. */
export function toggleSplitPaneSize({
  size,
  restoredSize,
  ...bounds
}: SplitPaneToggleParams): number {
  return size > bounds.min
    ? bounds.min
    : clampSplitPaneSize(restoredSize, bounds);
}

export interface SplitPaneKeyParams extends SplitPaneToggleParams {
  key: string;
  orientation: SplitPaneOrientation;
}

/**
 * The size a key press on the divider asks for, as in the WAI-ARIA window
 * splitter: arrows along the resized axis only. `undefined` for any other key.
 */
export function sizeFromKey({
  key,
  orientation,
  ...params
}: SplitPaneKeyParams): number | undefined {
  const isHorizontal = orientation === "horizontal";
  switch (key) {
    case isHorizontal ? "ArrowLeft" : "ArrowUp":
      return clampSplitPaneSize(params.size - splitPaneSizeStep, params);
    case isHorizontal ? "ArrowRight" : "ArrowDown":
      return clampSplitPaneSize(params.size + splitPaneSizeStep, params);
    case "Home":
      return params.min;
    case "End":
      return params.max;
    case "Enter":
      return toggleSplitPaneSize(params);
    default:
      return undefined;
  }
}
