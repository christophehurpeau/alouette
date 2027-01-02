import { useEffect, useState } from "react";
import { useReducedMotion } from "../../core/ReducedMotionContext";

/**
 * Stays `true` for `exitDurationMs` after `visible` turned `false`, the time
 * for an exit animation to play before the element unmounts. Under reduced
 * motion it follows `visible`.
 */
export function useExitHold(visible: boolean, exitDurationMs: number): boolean {
  const reducedMotion = useReducedMotion();
  const [isHeld, setIsHeld] = useState(visible);
  if (visible && !isHeld) setIsHeld(true);

  useEffect(() => {
    if (visible) return undefined;
    const timer = setTimeout(() => {
      setIsHeld(false);
    }, exitDurationMs);
    return () => {
      clearTimeout(timer);
    };
  }, [visible, exitDurationMs]);

  return visible || (isHeld && !reducedMotion);
}
