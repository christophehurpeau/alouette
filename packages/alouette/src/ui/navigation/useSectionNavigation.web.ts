import {
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { createScrollSpy } from "./scrollSpy.web";
import type {
  SectionNavigation,
  SectionNavigationParams,
} from "./useSectionNavigation";

/** Moves the focus without scrolling, so the next Tab goes on from there. */
function focusSection(section: HTMLElement): void {
  if (section.tabIndex < 0 && !section.hasAttribute("tabindex")) {
    section.setAttribute("tabindex", "-1");
  }
  section.focus({ preventScroll: true });
}

function pushHref(href: string): void {
  if (new URL(href, document.baseURI).href === window.location.href) return;
  // Unlike `location.hash`, which would jump to the section. A router reads its
  // own state back from the entry.
  window.history.pushState(window.history.state, "", href);
}

function isOnThisPage(href: string): boolean {
  const { origin, pathname, search } = new URL(href, document.baseURI);
  const { location } = window;
  return (
    origin === location.origin &&
    pathname === location.pathname &&
    search === location.search
  );
}

export function useSectionNavigation({
  scrollOffset,
  onCurrentChange,
}: SectionNavigationParams): SectionNavigation {
  const reducedMotion = useReducedMotion();
  const latestRef = useRef({ scrollOffset, onCurrentChange, reducedMotion });
  useLayoutEffect(() => {
    latestRef.current = { scrollOffset, onCurrentChange, reducedMotion };
  });
  // oxlint-disable-next-line react/hook-use-state -- one spy per table, never replaced
  const [spy] = useState(() =>
    createScrollSpy({
      readScrollOffset: () => latestRef.current.scrollOffset,
      onCurrentChange: (id) => {
        latestRef.current.onCurrentChange(id);
      },
    }),
  );

  useEffect(() => spy.start(), [spy]);
  useEffect(() => {
    spy.refresh();
  }, [spy, scrollOffset]);

  return useMemo(
    () => ({
      addSection: spy.addSection,
      pressSection: ({ id, href, event, onPress }) => {
        const { ctrlKey, metaKey, shiftKey } = event as unknown as MouseEvent;
        // The browser opens the link in another tab or window.
        if (ctrlKey || metaKey || shiftKey) return false;

        onPress?.(event);
        if (event.isDefaultPrevented()) return false;

        const latest = latestRef.current;
        const section = document.getElementById(id);
        // The link leads to another page, which may have a section of that id too.
        if (!section || !isOnThisPage(href)) return true;
        event.preventDefault();
        spy.pin(id);
        spy.scrollTo(section, latest.reducedMotion ? "instant" : "smooth");
        pushHref(href);
        focusSection(section);
        return true;
      },
    }),
    [spy],
  );
}
