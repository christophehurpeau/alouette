import { useEffect, useMemo, useRef } from "react";

// Long enough to cross the gap between the trigger and the panel, so the
// pointer can move onto the panel without closing it (WCAG 1.4.13).
const hoverEndDelayMs = 100;

export interface HoverEnd {
  cancel: () => void;
  schedule: () => void;
}

/**
 * Web only: ends the hover of a trigger and its `TooltipPanel` once the pointer
 * has left both. `onEnd` is stable: a state setter, or memoized.
 */
export function useHoverEnd(onEnd: () => void): HoverEnd {
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
    };
  }, []);

  return useMemo(() => {
    const cancel = (): void => {
      clearTimeout(timerRef.current);
    };
    return {
      cancel,
      schedule: () => {
        cancel();
        timerRef.current = setTimeout(onEnd, hoverEndDelayMs);
      },
    };
  }, [onEnd]);
}
