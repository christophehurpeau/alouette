import { useEffect, useRef, useState } from "react";

export const loadingOverlayTimingsMs = {
  /** a load shorter than this shows nothing */
  delay: 200,
  /** once shown, the busy state stays at least this long, so it never flickers */
  minDuration: 500,
} as const;

export interface UseDelayedBusyParams {
  delayMs: number;
  minDurationMs: number;
}

/**
 * Whether to show that `loading` is on: only once it has lasted `delayMs`, and
 * then for `minDurationMs` at least.
 */
export function useDelayedBusy(
  loading: boolean,
  { delayMs, minDurationMs }: UseDelayedBusyParams,
): boolean {
  const [busy, setBusy] = useState(loading && delayMs <= 0);
  const busySinceRef = useRef(0);

  useEffect(() => {
    if (busy) busySinceRef.current = performance.now();
  }, [busy]);

  useEffect(() => {
    if (loading === busy) return undefined;
    const waitMs = loading
      ? delayMs
      : Math.max(0, busySinceRef.current + minDurationMs - performance.now());
    const timer = setTimeout(() => {
      setBusy(loading);
    }, waitMs);
    return () => {
      clearTimeout(timer);
    };
  }, [loading, busy, delayMs, minDurationMs]);

  return busy;
}
