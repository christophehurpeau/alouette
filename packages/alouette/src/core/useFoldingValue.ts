import { useEffect, useState } from "react";
import { useReducedMotion } from "./ReducedMotionContext";

/**
 * `entering` for a value that came after the mount, `present` for one that was
 * there from the start, which has nothing to animate.
 */
export type FoldingPhase = "entering" | "idle" | "leaving" | "present";

export interface FoldingValue<T> {
  /** The current value, or the one cleared last while it folds away. */
  shown: T | null;
  phase: FoldingPhase;
}

/**
 * Keeps a cleared value for `exitDurationMs`, so what renders it can fold away.
 * A value replacing another stays in the same phase: only its content changes.
 */
export function useFoldingValue<T>(
  value: T | null,
  exitDurationMs: number,
): FoldingValue<T> {
  const reducedMotion = useReducedMotion();
  const [previous, setPrevious] = useState(value);
  const [leaving, setLeaving] = useState<T | null>(null);
  const [presentSinceMount, setPresentSinceMount] = useState(value !== null);
  if (value !== previous) {
    setPrevious(value);
    setLeaving(value === null && !reducedMotion ? previous : null);
    if (value === null) setPresentSinceMount(false);
  }

  useEffect(() => {
    if (leaving === null) return undefined;
    const timer = setTimeout(() => {
      setLeaving(null);
    }, exitDurationMs);
    return () => {
      clearTimeout(timer);
    };
  }, [leaving, exitDurationMs]);

  const phase = ((): FoldingPhase => {
    if (value !== null) return presentSinceMount ? "present" : "entering";
    return leaving === null ? "idle" : "leaving";
  })();
  return { shown: value ?? leaving, phase };
}
