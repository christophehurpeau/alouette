import { type ComponentRef, useEffect, useState } from "react";
import type { ScrollView as RNScrollView } from "react-native";
import type { ToolbarScrollProps } from "./useToolbarScrollFade";

const fadeLengthPx = 32;

/**
 * Fades the edge the controls go on past, so a bar cut between two of them
 * does not read as complete. A mask, since the bar does not know the ground it
 * sits on; each side is as long as what is hidden there, up to 32px, so it
 * grows with the scroll. The scroll padding brings a control reached with the
 * keyboard clear of it.
 */
export function useToolbarScrollFade(): ToolbarScrollProps {
  const [scrollView, setScrollView] = useState<ComponentRef<
    typeof RNScrollView
  > | null>(null);

  useEffect(() => {
    const scroller = scrollView as unknown as HTMLElement | null;
    if (!scroller) return undefined;

    const applyFade = (): void => {
      const start = Math.max(0, scroller.scrollLeft);
      // A fraction of a pixel is a rounded width, not a hidden control.
      const hidden = scroller.scrollWidth - scroller.clientWidth;
      const end = Math.max(0, hidden - start);
      scroller.style.scrollPaddingInline = `${fadeLengthPx}px`;
      scroller.style.maskImage =
        hidden < 1
          ? ""
          : `linear-gradient(to right, transparent, black ${Math.min(start, fadeLengthPx)}px, black calc(100% - ${Math.min(end, fadeLengthPx)}px), transparent)`;
    };

    applyFade();
    scroller.addEventListener("scroll", applyFade, { passive: true });
    const observer = new ResizeObserver(applyFade);
    observer.observe(scroller);
    if (scroller.firstElementChild) {
      observer.observe(scroller.firstElementChild);
    }
    return () => {
      observer.disconnect();
      scroller.removeEventListener("scroll", applyFade);
    };
  }, [scrollView]);

  return { ref: setScrollView };
}
