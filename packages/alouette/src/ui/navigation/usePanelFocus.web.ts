import { useEffect, useEffectEvent } from "react";
import type { PanelFocusParams } from "./usePanelFocus";

/**
 * The panel is portaled at the end of the document, away from its trigger: a
 * press on the trigger moves the focus to the current link, and a Tab past
 * either end of the list goes on from the trigger. Closed with the focus still
 * inside (Escape), it hands it back; a link has moved it to its section.
 */
export function usePanelFocus({
  panelNode,
  triggerRef,
  pinned,
  close,
}: PanelFocusParams): void {
  const closePanel = useEffectEvent(close);

  useEffect(() => {
    const panel = panelNode as unknown as HTMLElement | null;
    if (!panel || !pinned) return undefined;
    const trigger = triggerRef.current as unknown as HTMLElement | null;
    const readLinks = (): HTMLElement[] => [
      ...panel.querySelectorAll<HTMLElement>("a[href]"),
    ];

    const links = readLinks();
    const currentLink = links.find((link) => link.hasAttribute("aria-current"));
    (currentLink ?? links[0])?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Tab") return;
      const edge = readLinks().at(event.shiftKey ? 0 : -1);
      if (document.activeElement !== edge) return;
      trigger?.focus({ preventScroll: true });
      closePanel();
    };
    panel.addEventListener("keydown", onKeyDown);
    return () => {
      panel.removeEventListener("keydown", onKeyDown);
      const active = document.activeElement;
      if (
        active === null ||
        active === document.body ||
        panel.contains(active)
      ) {
        trigger?.focus({ preventScroll: true });
      }
    };
  }, [panelNode, triggerRef, pinned]);
}
