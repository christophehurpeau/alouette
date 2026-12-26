import { useEffect } from "react";

// Counted, so a dialog opened over another one keeps the page locked until
// the last one closes.
let lockCount = 0;
let unlock: (() => void) | undefined;

function lockDocumentScroll(): () => void {
  const root = document.documentElement;
  const { overflow, scrollbarGutter } = root.style;
  // A classic scrollbar takes width: its gutter stays reserved once it is
  // gone, so the page does not shift sideways under the backdrop.
  const hasScrollbar = window.innerWidth > root.clientWidth;
  root.style.overflow = "hidden";
  if (hasScrollbar) root.style.scrollbarGutter = "stable";
  return () => {
    root.style.overflow = overflow;
    root.style.scrollbarGutter = scrollbarGutter;
  };
}

/**
 * react-native-web's `Modal` is a fixed layer over the page, which still
 * scrolls under it: a wheel over the backdrop chains to the document, the only
 * scroller among its ancestors.
 */
export function useDocumentScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return undefined;
    if (lockCount === 0) unlock = lockDocumentScroll();
    lockCount += 1;
    return () => {
      lockCount -= 1;
      if (lockCount > 0) return;
      unlock?.();
      unlock = undefined;
    };
  }, [locked]);
}
