import { type ComponentRef, useLayoutEffect, useRef } from "react";
import type { View as RNView } from "react-native";
import type { InertContent } from "./useInertContent";

/**
 * Makes a mounted content impossible to press, focus or reach with assistive
 * tech while `inert`. The browser drops to the body a focus that becomes
 * inert: the region takes it instead, so Tab goes on from there, and gives it
 * back to the same element unless the user has moved it.
 */
export function useInertContent(inert: boolean): InertContent {
  const regionRef = useRef<ComponentRef<typeof RNView>>(null);
  const contentRef = useRef<ComponentRef<typeof RNView>>(null);

  useLayoutEffect(() => {
    const region = regionRef.current as unknown as HTMLElement | null;
    const content = contentRef.current as unknown as HTMLElement | null;
    if (!inert || !region || !content) return undefined;

    const active = document.activeElement;
    const focused =
      active instanceof HTMLElement && content.contains(active) ? active : null;
    if (focused) {
      // Only while it holds the focus: a press on a text of the region would
      // otherwise focus it.
      region.tabIndex = -1;
      region.addEventListener(
        "blur",
        () => {
          region.removeAttribute("tabindex");
        },
        { once: true },
      );
      region.focus({ preventScroll: true });
    }
    content.inert = true;

    return () => {
      content.inert = false;
      if (focused?.isConnected && document.activeElement === region) {
        focused.focus({ preventScroll: true });
      }
    };
  }, [inert]);

  return { regionRef, contentRef, contentProps: {} };
}
