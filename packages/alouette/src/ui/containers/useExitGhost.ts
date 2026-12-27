import { type RefCallback, type RefObject, useCallback } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { useReducedMotion } from "../../core/ReducedMotionContext";

export const enterAnimationClassName = "animate-panel-in";
const exitAnimationClassName = "animate-panel-out";

interface ScrolledElement {
  element: Element;
  scrollTop: number;
}

interface Ghost {
  node: HTMLElement;
  scrolledElements: ScrolledElement[];
}

/** A picture of the panel: no id, no role, nothing to focus or press. */
function createGhost(panel: HTMLElement): Ghost {
  const node = panel.cloneNode(true) as HTMLElement;
  const originals = [panel, ...panel.querySelectorAll("*")];
  const scrolledElements: ScrolledElement[] = [];
  [node, ...node.querySelectorAll("*")].forEach((element, index) => {
    element.removeAttribute("id");
    element.removeAttribute("role");
    const scrollTop = originals[index]?.scrollTop ?? 0;
    if (scrollTop > 0) scrolledElements.push({ element, scrollTop });
  });
  node.setAttribute("aria-hidden", "true");
  node.inert = true;
  return { node, scrolledElements };
}

function playExit({ node, scrolledElements }: Ghost): void {
  node
    .querySelector(`.${enterAnimationClassName}`)
    ?.classList.replace(enterAnimationClassName, exitAnimationClassName);
  // First in the body, so that a panel opening meanwhile, at the same z-index,
  // is painted over it.
  document.body.prepend(node);
  // Only once in the page: a detached element does not scroll.
  for (const { element, scrollTop } of scrolledElements) {
    element.scrollTop = scrollTop;
  }
  setTimeout(() => {
    node.remove();
  }, animationDurationsMs.dismiss);
}

/**
 * The ref of a portaled panel that animates out: as React removes the panel,
 * an inert copy of its DOM takes its place for the exit animation.
 *
 * A copy rather than a panel kept mounted, as `PresenceOne` does: what a panel
 * holds gives the focus back, drops its listeners and resets as it unmounts
 * (`Menu`, downshift), which has to happen on close and not once the panel has
 * faded.
 */
export function useExitGhost(
  nodeRef: RefObject<HTMLDivElement | null>,
): RefCallback<HTMLDivElement> {
  const reducedMotion = useReducedMotion();
  return useCallback(
    (node: HTMLDivElement) => {
      nodeRef.current = node;
      return () => {
        nodeRef.current = null;
        if (reducedMotion) return;
        // React detaches a ref before it removes the node, so the scroll
        // positions are still there. It also detaches one it keeps (a new
        // callback, StrictMode): only a node gone from the page has left.
        const ghost = createGhost(node);
        queueMicrotask(() => {
          if (!node.isConnected) playExit(ghost);
        });
      };
    },
    [nodeRef, reducedMotion],
  );
}
