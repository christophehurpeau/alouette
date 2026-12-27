import { getCurrentSection } from "./currentSection";

/** Frames without a move after which a scroll is over. */
const settledFrames = 10;

interface Layout {
  scroller: Element;
  viewportHeight: number;
  scrollTop: number;
  maxScrollTop: number;
  sections: { id: string; top: number }[];
}

function isSectionScroller(element: Element): boolean {
  return (
    element.scrollHeight - element.clientHeight > 1 &&
    /auto|scroll/.test(getComputedStyle(element).overflowY)
  );
}

// Not a parameter: an app shell owns its scroll container, out of the reach of
// the screen that renders the table.
function findScroller(section: Element): Element {
  let ancestor = section.parentElement;
  while (ancestor && ancestor !== document.body) {
    if (isSectionScroller(ancestor)) return ancestor;
    ancestor = ancestor.parentElement;
  }
  return document.scrollingElement ?? document.documentElement;
}

function readLayout(ids: Iterable<string>): Layout | undefined {
  const elements = [...ids].flatMap((id) => document.getElementById(id) ?? []);
  const [firstElement] = elements;
  if (!firstElement) return undefined;

  const scroller = findScroller(firstElement);
  const viewportTop =
    scroller === document.scrollingElement
      ? 0
      : scroller.getBoundingClientRect().top + scroller.clientTop;
  const { scrollTop, scrollHeight, clientHeight } = scroller;
  return {
    scroller,
    viewportHeight: clientHeight,
    scrollTop,
    maxScrollTop: scrollHeight - clientHeight,
    sections: elements.map((element) => ({
      id: element.id,
      top: element.getBoundingClientRect().top - viewportTop + scrollTop,
    })),
  };
}

/** The section the reader asked for, current until they scroll away from it. */
interface Pin {
  id: string;
  /** Where its scroll ended, `undefined` while it runs. */
  restScrollTop: number | undefined;
}

export interface ScrollSpyParams {
  readScrollOffset: () => number;
  onCurrentChange: (id: string) => void;
}

export interface ScrollSpy {
  /** Listens until the returned function is called. */
  start: () => () => void;
  addSection: (id: string) => () => void;
  /** Reads the current section again, on the next frame. */
  refresh: () => void;
  /** Keeps `id` current through the scroll that is about to reach it. */
  pin: (id: string) => void;
  /** Scrolls to a section, clear of the scroll offset. */
  scrollTo: (section: Element, behavior: ScrollBehavior) => void;
}

/**
 * Reads the current section off the scroll position rather than off an
 * `IntersectionObserver`: the observer reports the crossing of a line, where
 * the two ends of the page need to know how much scroll is left.
 */
export function createScrollSpy({
  readScrollOffset,
  onCurrentChange,
}: ScrollSpyParams): ScrollSpy {
  const ids = new Set<string>();
  let started = false;
  let pin: Pin | undefined;
  let refreshFrame: number | undefined;
  let followFrame: number | undefined;
  let observedScroller: Element | undefined;
  let resizeObserver: ResizeObserver | undefined;

  const observeContent = (scroller: Element | undefined): void => {
    if (scroller === observedScroller) return;
    observedScroller = scroller;
    resizeObserver?.disconnect();
    resizeObserver?.observe(document.body);
    for (const child of scroller?.children ?? []) {
      resizeObserver?.observe(child);
    }
  };

  const update = (): void => {
    const layout = readLayout(ids);
    observeContent(layout?.scroller);
    if (!layout) return;
    if (pin) {
      if (
        pin.restScrollTop === undefined ||
        Math.abs(layout.scrollTop - pin.restScrollTop) <= 1
      ) {
        return;
      }
      pin = undefined;
    }
    const current = getCurrentSection(layout.sections, {
      ...layout,
      scrollOffset: readScrollOffset(),
    });
    if (current !== undefined) onCurrentChange(current);
  };

  const refresh = (): void => {
    if (!started || refreshFrame !== undefined) return;
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = undefined;
      update();
    });
  };

  // A section near the end cannot reach the top: it stays current as long as
  // the scroll brought it into view. Out of view, the reader took over.
  const settlePin = (id: string): void => {
    const layout = readLayout(ids);
    const section = layout?.sections.find((candidate) => candidate.id === id);
    const visible =
      layout !== undefined &&
      section !== undefined &&
      section.top >= layout.scrollTop - 1 &&
      section.top < layout.scrollTop + layout.viewportHeight;
    pin = visible ? { id, restScrollTop: layout.scrollTop } : undefined;
    if (visible) onCurrentChange(id);
    update();
  };

  // Counted in frames: `scrollend` never fires for a scroll with nowhere to go,
  // and a timer would expire during a long task in the middle of a scroll.
  const followPin = (id: string): void => {
    let lastScrollTop: number | undefined;
    let stillFrames = 0;
    const follow = (): void => {
      const scrollTop = readLayout(ids)?.scrollTop;
      stillFrames = scrollTop === lastScrollTop ? stillFrames + 1 : 0;
      lastScrollTop = scrollTop;
      if (stillFrames < settledFrames) {
        followFrame = requestAnimationFrame(follow);
      } else {
        settlePin(id);
      }
    };
    followFrame = requestAnimationFrame(follow);
  };

  const stopFollowing = (): void => {
    if (followFrame !== undefined) cancelAnimationFrame(followFrame);
    followFrame = undefined;
  };

  // The browser has already moved to the section of the URL.
  const pinLocationHash = (): void => {
    const { hash, href } = window.location;
    if (hash === "") return;
    const id = [...ids].find(
      (candidate) => new URL(`#${candidate}`, href).hash === hash,
    );
    if (id === undefined) return;
    stopFollowing();
    settlePin(id);
  };

  return {
    start: () => {
      started = true;
      resizeObserver = new ResizeObserver(refresh);
      // Captured, since a scroll event does not bubble: it covers a scroll
      // container as well as the window.
      const scrollOptions = { capture: true, passive: true };
      document.addEventListener("scroll", refresh, scrollOptions);
      window.addEventListener("resize", refresh);
      window.addEventListener("hashchange", pinLocationHash);
      pinLocationHash();
      update();
      return () => {
        started = false;
        pin = undefined;
        observedScroller = undefined;
        resizeObserver?.disconnect();
        document.removeEventListener("scroll", refresh, scrollOptions);
        window.removeEventListener("resize", refresh);
        window.removeEventListener("hashchange", pinLocationHash);
        stopFollowing();
        if (refreshFrame !== undefined) cancelAnimationFrame(refreshFrame);
        refreshFrame = undefined;
      };
    },
    addSection: (id) => {
      ids.add(id);
      refresh();
      return () => {
        ids.delete(id);
        refresh();
      };
    },
    refresh,
    pin: (id) => {
      stopFollowing();
      pin = { id, restScrollTop: undefined };
      followPin(id);
    },
    scrollTo: (section, behavior) => {
      const layout = readLayout([section.id]);
      const top = layout?.sections[0]?.top;
      if (!layout || top === undefined) return;
      // `scroll`, not its alias `scrollTo`, which react-native-web replaces on a
      // `ScrollView` with react-native's.
      layout.scroller.scroll({ top: top - readScrollOffset(), behavior });
    },
  };
}
