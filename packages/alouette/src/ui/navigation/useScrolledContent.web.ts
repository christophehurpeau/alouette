import { useEffect, useState } from "react";
import { findScroller } from "./findScroller.web";
import { type VisibleRange, getVisibleRange } from "./scrollMapGeometry";
import type {
  ScrolledContent,
  ScrolledContentParams,
} from "./useScrolledContent";

interface Layout {
  scroller: Element;
  hiddenAbove: number;
  viewportHeight: number;
  contentHeight: number;
}

function readLayout(contentId: string): Layout | undefined {
  const content = document.getElementById(contentId);
  if (!content) return undefined;
  const scroller = findScroller(content);
  const viewportTop =
    scroller === document.scrollingElement
      ? 0
      : scroller.getBoundingClientRect().top + scroller.clientTop;
  const { top, height } = content.getBoundingClientRect();
  return {
    scroller,
    hiddenAbove: viewportTop - top,
    viewportHeight: scroller.clientHeight,
    contentHeight: height,
  };
}

function scrollToPosition(contentId: string, position: number): void {
  const layout = readLayout(contentId);
  if (!layout) return;
  const { scroller, hiddenAbove, viewportHeight, contentHeight } = layout;
  const target = position * Math.max(contentHeight - viewportHeight, 0);
  // `scroll`, not its alias `scrollTo`, which react-native-web replaces on a
  // `ScrollView` with react-native's.
  scroller.scroll({
    top: scroller.scrollTop + target - hiddenAbove,
    behavior: "instant",
  });
}

export function useScrolledContent({
  contentId,
}: ScrolledContentParams): ScrolledContent {
  const [visibleRange, setVisibleRange] = useState<VisibleRange>();

  useEffect(() => {
    let frame: number | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let observedContent: Element | null = null;
    let observedScroller: Element | undefined;
    // The content may come after the map, or be replaced, and the scroll
    // container be resized without either of them.
    const observe = (scroller: Element | undefined): void => {
      const content = document.getElementById(contentId);
      if (content === observedContent && scroller === observedScroller) return;
      observedContent = content;
      observedScroller = scroller;
      resizeObserver?.disconnect();
      if (content) resizeObserver?.observe(content);
      if (scroller) resizeObserver?.observe(scroller);
    };
    const update = (): void => {
      const layout = readLayout(contentId);
      observe(layout?.scroller);
      const next = layout && getVisibleRange(layout);
      setVisibleRange((current) =>
        current?.start === next?.start && current?.size === next?.size
          ? current
          : next,
      );
    };
    const refresh = (): void => {
      frame ??= requestAnimationFrame(() => {
        frame = undefined;
        update();
      });
    };

    resizeObserver = new ResizeObserver(refresh);
    // What is inserted before the content moves it without resizing it.
    const mutationObserver = new MutationObserver(refresh);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    update();
    // Captured, since a scroll event does not bubble: it covers a scroll
    // container as well as the window.
    const scrollOptions = { capture: true, passive: true };
    document.addEventListener("scroll", refresh, scrollOptions);
    window.addEventListener("resize", refresh);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      mutationObserver.disconnect();
      document.removeEventListener("scroll", refresh, scrollOptions);
      window.removeEventListener("resize", refresh);
    };
  }, [contentId]);

  return {
    visibleRange,
    scrollToPosition: (position) => {
      scrollToPosition(contentId, position);
    },
  };
}
