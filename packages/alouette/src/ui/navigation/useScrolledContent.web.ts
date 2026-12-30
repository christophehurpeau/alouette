import { useEffect, useState } from "react";
import { type VisibleRange, getVisibleRange } from "./scrollMapGeometry";
import type {
  ScrolledContent,
  ScrolledContentParams,
} from "./useScrolledContent";

// Not a parameter: an app shell owns its scroll container, out of the reach of
// the screen that renders the map.
function findScroller(content: Element): Element {
  let ancestor = content.parentElement;
  while (ancestor && ancestor !== document.body) {
    if (
      ancestor.scrollHeight - ancestor.clientHeight > 1 &&
      /auto|scroll/.test(getComputedStyle(ancestor).overflowY)
    ) {
      return ancestor;
    }
    ancestor = ancestor.parentElement;
  }
  return document.scrollingElement ?? document.documentElement;
}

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
  total,
}: ScrolledContentParams): ScrolledContent {
  const [visibleRange, setVisibleRange] = useState<VisibleRange>();

  // `total` changes with the content, which may have been missing until then.
  useEffect(() => {
    let frame: number | undefined;
    const update = (): void => {
      const layout = readLayout(contentId);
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

    update();
    const resizeObserver = new ResizeObserver(refresh);
    const content = document.getElementById(contentId);
    if (content) resizeObserver.observe(content);
    // Captured, since a scroll event does not bubble: it covers a scroll
    // container as well as the window.
    const scrollOptions = { capture: true, passive: true };
    document.addEventListener("scroll", refresh, scrollOptions);
    window.addEventListener("resize", refresh);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      document.removeEventListener("scroll", refresh, scrollOptions);
      window.removeEventListener("resize", refresh);
    };
  }, [contentId, total]);

  return {
    visibleRange,
    scrollToPosition: (position) => {
      scrollToPosition(contentId, position);
    },
  };
}
