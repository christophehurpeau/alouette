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

/** The position an entry of the history was left at, a reload included. */
function readPosition(key: string): number | undefined {
  try {
    const position = sessionStorage.getItem(`scroll:${key}`);
    return position === null ? undefined : Number(position);
  } catch {
    // Storage is refused to the page: it starts at its top.
    return undefined;
  }
}

function writePosition(key: string, position: number): void {
  try {
    sessionStorage.setItem(`scroll:${key}`, String(position));
  } catch {
    // As above.
  }
}

/**
 * The page scrolls in the layout's panel, which the browser does not handle as
 * it does the window: a new page starts at its top or at the hash of its URL,
 * the back button and a reload find a page where it was left. The focus moves
 * to the title of a new page, for the next Tab to go on from there.
 */
export function useScrollOnNavigation(
  contentRef: RefObject<HTMLElement | null>,
): void {
  const { key, hash, pathname } = useLocation();
  const navigationType = useNavigationType();
  const shownPathnameRef = useRef(pathname);

  useLayoutEffect(() => {
    const content = contentRef.current;
    const scroller = findScroller(content);
    if (!content || !scroller) return undefined;

    const isNewPage = shownPathnameRef.current !== pathname;
    shownPathnameRef.current = pathname;
    const position =
      navigationType === NavigationType.Pop ? readPosition(key) : undefined;
    const section =
      hash === ""
        ? null
        : document.getElementById(decodeURIComponent(hash.slice(1)));

    if (position !== undefined) scroller.scrollTop = position;
    else if (section) section.scrollIntoView();
    else scroller.scrollTop = 0;

    if (isNewPage) {
      const title = content.querySelector<HTMLElement>("h1");
      title?.setAttribute("tabindex", "-1");
      title?.focus({ preventScroll: true });
    }

    const savePosition = (): void => {
      writePosition(key, scroller.scrollTop);
    };
    savePosition();
    scroller.addEventListener("scroll", savePosition, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", savePosition);
    };
  }, [contentRef, key, hash, pathname, navigationType]);
}
