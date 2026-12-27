export type PaginationItem = number | "ellipsis-end" | "ellipsis-start";

export interface PaginationItemsParams {
  page: number;
  pageCount: number;
  siblingCount: number;
}

/** First, last, current, its siblings, and one place on each side of them. */
function maxItemCount(siblingCount: number): number {
  return 2 * siblingCount + 5;
}

function pageRange(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

/**
 * The pages to show, in order. Once pages are elided the number of items is
 * constant, so the controls do not move under the pointer from page to page,
 * and an ellipsis always stands for two pages or more: a single one is shown.
 */
export function paginationItems({
  page,
  pageCount,
  siblingCount,
}: PaginationItemsParams): PaginationItem[] {
  if (pageCount <= maxItemCount(siblingCount)) return pageRange(1, pageCount);

  // The pages in a row at an end, up to the one ellipsis.
  const endLength = 2 * siblingCount + 3;
  if (page <= siblingCount + 3) {
    return [...pageRange(1, endLength), "ellipsis-end", pageCount];
  }
  if (page >= pageCount - siblingCount - 2) {
    return [
      1,
      "ellipsis-start",
      ...pageRange(pageCount - endLength + 1, pageCount),
    ];
  }
  return [
    1,
    "ellipsis-start",
    ...pageRange(page - siblingCount, page + siblingCount),
    "ellipsis-end",
    pageCount,
  ];
}

/** The breakpoint under which the pages give way to the summary. */
export type PaginationCollapse = "lg" | "md" | "none" | "sm";

/**
 * The smallest breakpoint whose screen, less a 16px margin on each side, holds
 * every page on one line (`none`: a 320px phone does). Reckoned from the
 * comfortable sizes, so a compact pagination has room to spare.
 */
export function paginationCollapse({
  pageCount,
  siblingCount,
}: Omit<PaginationItemsParams, "page">): PaginationCollapse {
  const digits = String(pageCount).length;
  // `min-w-control-md`, or the label and its `px-xs` once it is wider.
  const itemWidth = Math.max(44, digits * 11 + 16);
  // The previous and next controls included, `gap-xxs` between all of them.
  const itemCount = Math.min(pageCount, maxItemCount(siblingCount)) + 2;
  const width = itemCount * (itemWidth + 4) - 4;

  if (width <= 320 - 32) return "none";
  if (width <= 480 - 32) return "sm";
  if (width <= 768 - 32) return "md";
  return "lg";
}
