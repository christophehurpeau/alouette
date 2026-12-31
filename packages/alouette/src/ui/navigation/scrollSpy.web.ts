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

/** `hash` without its escape sequences, as is when it has invalid ones. */
function unescapeHash(hash: string): string {
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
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
  /**
   * Makes `id` current, in every table that has it, and keeps it so through the
   * scroll that is about to reach it.
   */
  pin: (id: string) => void;
  /** Scrolls to a section, clear of the scroll offset. */
  scrollTo: (section: Element, behavior: ScrollBehavior) => void;
}

// The pins of the spies listening. A page may render its table twice, one per
// breakpoint: a section pressed in one is current in the other as well.
const startedPins = new Set<(id: string) => void>();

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
  let missingObserver: MutationObserver | undefined;
  let missingObserved = false;
  // The section of the hash has not been rendered yet: where the scroll was when
  // the page got that hash.
  let pendingHashScrollTop: number | undefined;

  const observeContent = (scroller: Element | undefined): void => {
    if (scroller === observedScroller) return;
    observedScroller = scroller;
    resizeObserver?.disconnect();
    resizeObserver?.observe(document.body);
    if (scroller) resizeObserver?.observe(scroller);
    for (const child of scroller?.children ?? []) {
      resizeObserver?.observe(child);
    }
  };

  // Sections rendered after the table (fetched content) resize nothing that is
  // observed when their scroll container has a fixed height.
  const observeMissingSections = (missing: boolean): void => {
    if (missing === missingObserved) return;
    missingObserved = missing;
    if (missing) {
      missingObserver?.observe(document.body, {
        childList: true,
        subtree: true,
      });
    } else {
      missingObserver?.disconnect();
    }
  };

  const stopFollowing = (): void => {
    if (followFrame !== undefined) cancelAnimationFrame(followFrame);
    followFrame = undefined;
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
  };

  const findHashSection = ():
    | { id: string; top: number; layout: Layout }
    | undefined => {
    const { hash, href } = window.location;
    if (hash === "") return undefined;
    const unescapedHash = unescapeHash(hash);
    // Escaped by the browser, or by who wrote the link.
    const id = [...ids].find(
      (candidate) =>
        new URL(`#${candidate}`, href).hash === hash ||
        `#${candidate}` === unescapedHash,
    );
    const layout = id === undefined ? undefined : readLayout([id]);
    const section = layout?.sections[0];
    return layout && section && { ...section, layout };
  };

  const scrollToTop = (
    { scroller }: Layout,
    top: number,
    behavior: ScrollBehavior,
  ): void => {
    // `scroll`, not its alias `scrollTo`, which react-native-web replaces on a
    // `ScrollView` with react-native's.
    scroller.scroll({ top: top - readScrollOffset(), behavior });
  };

  // The browser jumps to a hash with no regard for the scroll offset.
  const isBrowserJump = (
    { scrollTop, maxScrollTop }: Layout,
    top: number,
  ): boolean => Math.abs(Math.min(top, maxScrollTop) - scrollTop) <= 1;

  // Nor does it jump at all when the section was not there yet. Scrolled anywhere
  // else since, the page was restored or already read.
  const landOnHash = (hashScrollTop: number): void => {
    const section = findHashSection();
    if (!section) return;
    pendingHashScrollTop = undefined;
    stopFollowing();
    const { id, top, layout } = section;
    if (
      Math.abs(layout.scrollTop - hashScrollTop) <= 1 ||
      isBrowserJump(layout, top)
    ) {
      scrollToTop(layout, top, "instant");
    }
    settlePin(id);
  };

  const update = (): void => {
    if (pendingHashScrollTop !== undefined) landOnHash(pendingHashScrollTop);
    const layout = readLayout(ids);
    observeContent(layout?.scroller);
    observeMissingSections((layout?.sections.length ?? 0) < ids.size);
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
        update();
      }
    };
    followFrame = requestAnimationFrame(follow);
  };

  const startPin = (id: string): void => {
    if (!ids.has(id)) return;
    stopFollowing();
    pendingHashScrollTop = undefined;
    pin = { id, restScrollTop: undefined };
    onCurrentChange(id);
    followPin(id);
  };

  const onHashChange = (): void => {
    const section = findHashSection();
    if (!section) {
      pendingHashScrollTop =
        window.location.hash === ""
          ? undefined
          : (readLayout(ids)?.scrollTop ?? 0);
      return;
    }
    pendingHashScrollTop = undefined;
    const { id, top, layout } = section;
    stopFollowing();
    // Going back, the browser restores the scroll of the window only.
    const outOfView =
      top < layout.scrollTop - 1 ||
      top >= layout.scrollTop + layout.viewportHeight;
    if (
      isBrowserJump(layout, top) ||
      (outOfView && layout.scroller !== document.scrollingElement)
    ) {
      scrollToTop(layout, top, "instant");
    }
    settlePin(id);
    update();
  };

  return {
    start: () => {
      started = true;
      startedPins.add(startPin);
      resizeObserver = new ResizeObserver(refresh);
      missingObserver = new MutationObserver(refresh);
      // Captured, since a scroll event does not bubble: it covers a scroll
      // container as well as the window.
      const scrollOptions = { capture: true, passive: true };
      document.addEventListener("scroll", refresh, scrollOptions);
      window.addEventListener("resize", refresh);
      window.addEventListener("hashchange", onHashChange);
      pendingHashScrollTop = window.location.hash === "" ? undefined : 0;
      update();
      return () => {
        started = false;
        startedPins.delete(startPin);
        pin = undefined;
        observedScroller = undefined;
        resizeObserver?.disconnect();
        observeMissingSections(false);
        document.removeEventListener("scroll", refresh, scrollOptions);
        window.removeEventListener("resize", refresh);
        window.removeEventListener("hashchange", onHashChange);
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
        if (pin?.id === id) {
          stopFollowing();
          pin = undefined;
        }
        refresh();
      };
    },
    refresh,
    pin: (id) => {
      for (const start of startedPins) start(id);
    },
    scrollTo: (section, behavior) => {
      const layout = readLayout([section.id]);
      const top = layout?.sections[0]?.top;
      if (!layout || top === undefined) return;
      scrollToTop(layout, top, behavior);
    },
  };
}
