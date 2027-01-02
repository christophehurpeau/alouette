/** A move of the roving focus: to the previous or next item, or to an end. */
export type RovingStep = -1 | 1 | "first" | "last";

/** The index a step lands on among `count` items, wrapping past the ends. */
export function resolveRovingIndex(
  step: RovingStep,
  current: number,
  count: number,
): number {
  if (step === "first") return 0;
  if (step === "last") return count - 1;
  return (current + step + count) % count;
}

/** The index a step lands on among `count` items, stopping at the ends. */
export function resolveClampedIndex(
  step: RovingStep,
  current: number,
  count: number,
): number {
  if (step === "first") return 0;
  if (step === "last") return count - 1;
  return Math.min(Math.max(current + step, 0), count - 1);
}
