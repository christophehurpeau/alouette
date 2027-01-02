import {
  NavigationType,
  useLocation,
  useNavigationType,
} from "@rspress/core/runtime";
import { type RefObject, useLayoutEffect, useRef } from "react";

function findScroller(element: HTMLElement | null): HTMLElement | undefined {
  for (let node = element; node; node = node.parentElement) {
    if (["auto", "scroll"].includes(getComputedStyle(node).overflowY)) {
      return node;
    }
  }
  return undefined;
}

/**
 * The page scrolls in the layout's panel, which the browser does not handle as
 * it does the window: a new page starts at its top or at the hash of its URL,
 * and the back button finds the previous one where it was left.
 */
export function useScrollOnNavigation(
  contentRef: RefObject<HTMLElement | null>,
): void {
  const { key, hash } = useLocation();
  const navigationType = useNavigationType();
  const positionsRef = useRef(new Map<string, number>());
  const isFirstRef = useRef(true);

  useLayoutEffect(() => {
    const scroller = findScroller(contentRef.current);
    if (!scroller) return undefined;
    const positions = positionsRef.current;

    // The browser places the prerendered page itself.
    if (isFirstRef.current) isFirstRef.current = false;
    else if (navigationType === NavigationType.Pop && positions.has(key)) {
      scroller.scrollTop = positions.get(key) ?? 0;
    } else {
      const section =
        hash === ""
          ? null
          : document.getElementById(decodeURIComponent(hash.slice(1)));
      if (section) section.scrollIntoView();
      else scroller.scrollTop = 0;
    }

    const savePosition = (): void => {
      positions.set(key, scroller.scrollTop);
    };
    savePosition();
    scroller.addEventListener("scroll", savePosition, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", savePosition);
    };
  }, [contentRef, key, hash, navigationType]);
}
