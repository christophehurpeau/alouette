import { useEffect, useState } from "react";
import type { ButtonState } from "./ButtonStateOverlay";

/** Longer than a double click, short enough to go unnoticed by a new press. */
export const successPressGuardDurationMs = 500;

/**
 * Whether a button showing `state` ignores presses: while its action runs, and
 * just after its success, so a double press on a quick action runs it once.
 * Past that, a press runs the action again even if the success still shows. A
 * failure takes the next press at once, a retry.
 */
export function useButtonStatePending(state: ButtonState | undefined): boolean {
  const [isGuardOver, setIsGuardOver] = useState(false);
  useEffect(() => {
    if (state !== "success") return undefined;
    const timer = setTimeout(() => {
      setIsGuardOver(true);
    }, successPressGuardDurationMs);
    return () => {
      clearTimeout(timer);
      setIsGuardOver(false);
    };
  }, [state]);

  return state === "loading" || (state === "success" && !isGuardOver);
}
