import { type ComponentRef, use, useLayoutEffect, useRef } from "react";
import type { View as RNView } from "react-native";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { LeavingChipContext } from "./LeavingChipContext";
import type { SlidingChipRef } from "./useSlidingChip";

/**
 * Plays `chip` from where `leavingChip` is painted, a slide in flight
 * included, to its own `inset-0`. The insets move rather than a transform: a
 * scale would stretch the radius and the shadow.
 */
function playSlide(leavingChip: HTMLElement, chip: HTMLElement): void {
  const from = leavingChip.getBoundingClientRect();
  // Without a transition, the leaving chip goes at once and the entering one
  // is opaque at once: a single chip is painted at any time.
  leavingChip.style.transition = "none";
  chip.style.transition = "none";
  const to = chip.getBoundingClientRect();
  chip.style.inset = `${from.top - to.top}px ${to.right - from.right}px ${to.bottom - from.bottom}px ${from.left - to.left}px`;
  // Commits the starting box before the transition back to `inset-0`.
  chip.getBoundingClientRect();
  leavingChip.style.transition = "";
  chip.style.transition = "";
  chip.style.inset = "";
}

export function useSlidingChip(selected: boolean): SlidingChipRef {
  const leavingChipRef = use(LeavingChipContext);
  const reducedMotion = useReducedMotion();
  const chipRef = useRef<ComponentRef<typeof RNView> | null>(null);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  // React runs every cleanup of a commit before its layout effects, so the
  // deselected item has left its chip here when the selected one looks for it.
  useLayoutEffect(() => {
    const chip = chipRef.current as HTMLElement | null;
    if (!selected || !leavingChipRef || !chip) return undefined;
    const leavingChip = leavingChipRef.current;
    if (
      leavingChip?.isConnected &&
      leavingChip !== chip &&
      !reducedMotionRef.current
    ) {
      playSlide(leavingChip, chip);
    }
    return () => {
      leavingChipRef.current = chip;
      queueMicrotask(() => {
        leavingChipRef.current = undefined;
      });
    };
  }, [selected, leavingChipRef]);

  return chipRef;
}
