export interface SectionPosition {
  id: string;
  /** Distance from the start of the scrolled content, in px. */
  top: number;
}

export interface SectionScroll {
  scrollTop: number;
  /** The furthest `scrollTop` the content allows; 0 when it fits. */
  maxScrollTop: number;
  /** Height covered at the top of the scrolled area, in px. */
  scrollOffset: number;
}

// Sub-pixel layout rounding makes an exact equality unreliable.
const toleranceInPx = 1;

// A heading that reaches the top with next to nothing left to scroll would leave
// the sections after it no turn. Kept small: a heading at the top is the current
// one whenever there is any scroll left to share.
const minSectionScrollInPx = 4;

/**
 * The `scrollTop` from which each section is the current one: where its heading
 * reaches the top of the readable area. The sections too close to the end to
 * get there share what is left of the scroll, in proportion to their distance,
 * so each one is current in its turn and the last one at the very end.
 */
function getActivationScrollTops(
  sections: readonly SectionPosition[],
  { maxScrollTop, scrollOffset }: SectionScroll,
): number[] {
  const scrollTops = sections.map(({ top }) => top - scrollOffset);
  const lastReachable = scrollTops.findLastIndex(
    (scrollTop, index) =>
      scrollTop <=
      maxScrollTop - (scrollTops.length - 1 - index) * minSectionScrollInPx,
  );
  // With none within reach, the first section starts with the page.
  const from = scrollTops[Math.max(lastReachable, 0)] ?? 0;
  const start = lastReachable === -1 ? 0 : Math.max(from, 0);
  const distance = (scrollTops.at(-1) ?? 0) - from;

  return scrollTops.map((scrollTop, index) => {
    if (index <= lastReachable) return scrollTop;
    if (distance === 0) return start;
    return start + ((maxScrollTop - start) * (scrollTop - from)) / distance;
  });
}

/**
 * The section being read, whatever order the sections come in: the first one
 * from the very start, even above its heading, and the last one at the very
 * end, even when it is too short to reach the top.
 */
export function getCurrentSection(
  sections: readonly SectionPosition[],
  scroll: SectionScroll,
): string | undefined {
  const sorted = sections.toSorted((a, b) => a.top - b.top);
  if (scroll.scrollTop < toleranceInPx) return sorted[0]?.id;

  const activationScrollTops = getActivationScrollTops(sorted, scroll);
  const current = activationScrollTops.findLastIndex(
    (scrollTop) => scrollTop <= scroll.scrollTop + toleranceInPx,
  );
  return sorted[Math.max(current, 0)]?.id;
}
