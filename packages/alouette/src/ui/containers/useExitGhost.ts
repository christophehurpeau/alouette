import { type RefCallback, type RefObject, useCallback } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { type InertCopy, createInertCopy } from "./createInertCopy";

export const enterAnimationClassName = "animate-panel-in";
const exitAnimationClassName = "animate-panel-out";

function playExit(
  { node, restoreScroll }: InertCopy,
  container: ParentNode,
): void {
  node
    .querySelector(`.${enterAnimationClassName}`)
    ?.classList.replace(enterAnimationClassName, exitAnimationClassName);
  // First in its container, so that a panel opening meanwhile, at the same
  // z-index, is painted over it.
  container.prepend(node);
  restoreScroll();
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
        const ghost = createInertCopy(node);
        // `body`, or the panel of a dialog, which may be leaving as well.
        const container = node.parentNode;
        queueMicrotask(() => {
          if (!node.isConnected && container?.isConnected) {
            playExit(ghost, container);
          }
        });
      };
    },
    [nodeRef, reducedMotion],
  );
}
