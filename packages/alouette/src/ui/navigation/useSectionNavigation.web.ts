import { type MouseEvent, useEffect, useMemo, useRef, useState } from "react";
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

export function useSectionNavigation({
  scrollOffset,
  onCurrentChange,
  onNavigate,
}: SectionNavigationParams): SectionNavigation {
  const reducedMotion = useReducedMotion();
  const latestRef = useRef({
    scrollOffset,
    onCurrentChange,
    onNavigate,
    reducedMotion,
  });
  latestRef.current = {
    scrollOffset,
    onCurrentChange,
    onNavigate,
    reducedMotion,
  };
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
        if (ctrlKey || metaKey || shiftKey) return;

        onPress?.(event);
        if (event.isDefaultPrevented()) return;

        const latest = latestRef.current;
        if (latest.onNavigate) {
          event.preventDefault();
          latest.onCurrentChange(id);
          spy.pin(id);
          latest.onNavigate(id);
          return;
        }

        const section = document.getElementById(id);
        if (!section) return;
        event.preventDefault();
        latest.onCurrentChange(id);
        spy.pin(id);
        spy.scrollTo(section, latest.reducedMotion ? "instant" : "smooth");
        pushHref(href);
        focusSection(section);
      },
    }),
    [spy],
  );
}
