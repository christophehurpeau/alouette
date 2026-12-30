import { type ComponentRef, type RefObject, useEffect, useRef } from "react";
import type { ScrollView } from "react-native";
import { useReducedMotion } from "../../core/ReducedMotionContext";

// Laid out rather than painted, so the scale of an opening panel does not
// distort it.
function offsetTopIn(element: HTMLElement, scroller: HTMLElement): number {
  let top = 0;
  let current: Element | null = element;
  while (current instanceof HTMLElement && current !== scroller) {
    top += current.offsetTop;
    current = current.offsetParent;
  }
  return top;
}

/**
 * Keeps the current item of a list taller than its frame in view, with the row
 * before and after it. Only the list scrolls, where `scrollIntoView` would move
 * the page the reader is scrolling.
 */
export function useCurrentItemInView(
  scrollerRef: RefObject<ComponentRef<typeof ScrollView> | null>,
  value: string | undefined,
): void {
  const reducedMotion = useReducedMotion();
  const placedRef = useRef(false);

  useEffect(() => {
    const scroller = scrollerRef.current as unknown as HTMLElement | null;
    if (!scroller || scroller.scrollHeight <= scroller.clientHeight) return;
    const item = scroller.querySelector<HTMLElement>(
      '[aria-current="location"]',
    );
    if (!item) return;

    const margin = item.offsetHeight;
    const itemTop = offsetTopIn(item, scroller);
    const highest =
      itemTop + item.offsetHeight + margin - scroller.clientHeight;
    const lowest = itemTop - margin;
    const top = Math.min(Math.max(scroller.scrollTop, highest), lowest);
    // The first time, the list appears where it has to be.
    const smooth = placedRef.current && !reducedMotion;
    placedRef.current = true;
    // `scroll`, not `scrollTo`, which react-native-web replaces with
    // react-native's.
    if (top !== scroller.scrollTop) {
      scroller.scroll({ top, behavior: smooth ? "smooth" : "instant" });
    }
  }, [scrollerRef, value, reducedMotion]);
}
