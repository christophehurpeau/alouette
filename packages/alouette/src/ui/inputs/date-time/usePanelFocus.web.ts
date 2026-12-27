import {
  type ComponentRef,
  type RefCallback,
  type RefObject,
  useEffect,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import type { Focusable } from "./usePanelFocus";

function keepTabInside(panel: HTMLElement, event: KeyboardEvent): void {
  if (event.key !== "Tab") return;
  const tabStops = [...panel.querySelectorAll<HTMLElement>('[tabindex="0"]')];
  const first = tabStops[0];
  const last = tabStops.at(-1);
  const leaving = event.shiftKey ? first : last;
  if (!first || !last || document.activeElement !== leaving) return;
  event.preventDefault();
  (event.shiftKey ? last : first).focus();
}

/**
 * Keeps Tab inside the panel, portaled at the end of the page, and hands the
 * focus back to its opener once closed, unless it has moved elsewhere.
 */
export function usePanelFocus(
  openerRef: RefObject<Focusable | null>,
): RefCallback<ComponentRef<typeof RNView>> {
  const [panelNode, setPanelNode] = useState<ComponentRef<
    typeof RNView
  > | null>(null);

  useEffect(() => {
    const panel = panelNode as HTMLElement | null;
    if (!panel) return undefined;
    const listener = (event: KeyboardEvent): void => {
      keepTabInside(panel, event);
    };
    panel.addEventListener("keydown", listener);
    return () => {
      panel.removeEventListener("keydown", listener);
    };
  }, [panelNode]);

  useEffect(() => {
    const opener = openerRef.current;
    return () => {
      const active = document.activeElement;
      if (active === null || active === document.body) opener?.focus();
    };
  }, [openerRef]);

  return setPanelNode;
}
