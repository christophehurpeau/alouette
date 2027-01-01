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
 * before and after it where they fit. Only the list scrolls, where `scrollIntoView` would move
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
    if (!scroller) return undefined;

    const showCurrentItem = (behavior: ScrollBehavior): void => {
      if (scroller.scrollHeight <= scroller.clientHeight) return;
      const item = scroller.querySelector<HTMLElement>(
        '[aria-current="location"]',
      );
      if (!item) return;
      // Less than a row around it when the frame is too short for three.
      const room = scroller.clientHeight - item.offsetHeight;
      const margin = Math.max(0, Math.min(item.offsetHeight, room / 2));
      const lowest = offsetTopIn(item, scroller) - margin;
      const highest = lowest + 2 * margin - room;
      const top = Math.min(Math.max(scroller.scrollTop, highest), lowest);
      // `scroll`, not `scrollTo`, which react-native-web replaces with
      // react-native's.
      if (top !== scroller.scrollTop) scroller.scroll({ top, behavior });
    };

    // The first time, the list appears where it has to be.
    showCurrentItem(placedRef.current && !reducedMotion ? "smooth" : "instant");
    placedRef.current = true;

    // A shorter window, a table shown again by a breakpoint, or items added to
    // the list.
    let { clientHeight, scrollHeight } = scroller;
    const observer = new ResizeObserver(() => {
      if (
        scroller.clientHeight === clientHeight &&
        scroller.scrollHeight === scrollHeight
      ) {
        return;
      }
      ({ clientHeight, scrollHeight } = scroller);
      showCurrentItem("instant");
    });
    observer.observe(scroller);
    for (const child of scroller.children) observer.observe(child);
    return () => {
      observer.disconnect();
    };
  }, [scrollerRef, value, reducedMotion]);
}
