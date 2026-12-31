import type { VisibleRange } from "./scrollMapGeometry";

export interface ScrolledContentParams {
  contentId: string;
  total: number;
  visibleStart: number | undefined;
  visibleSize: number | undefined;
  onScrollTo: ((start: number) => void) | undefined;
}

export interface ScrolledContent {
  /** `undefined` with nothing to scroll to. */
  visibleRange: VisibleRange | undefined;
  /** Scrolls to a position, 0 being the very start and 1 the very end. */
  scrollToPosition: (position: number) => void;
}

/**
 * Native has no element to look up by id: the app says what is in view, and
 * scrolls.
 */
export function useScrolledContent({
  total,
  visibleStart,
  visibleSize,
  onScrollTo,
}: ScrolledContentParams): ScrolledContent {
  return {
    visibleRange:
      visibleStart === undefined ||
      visibleSize === undefined ||
      visibleSize >= total
        ? undefined
        : { start: visibleStart / total, size: visibleSize / total },
    scrollToPosition: (position) => {
      onScrollTo?.(position * Math.max(total - (visibleSize ?? 0), 0));
    },
  };
}
