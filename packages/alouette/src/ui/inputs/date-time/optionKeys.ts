import type { GridKey } from "./useGridFocus";

export interface MoveOptionParams {
  /** Whether each option can be chosen, in order. */
  enabled: boolean[];
  index: number;
  key: GridKey;
  /** 1 for a list. */
  columns: number;
}

function optionStep(key: GridKey, columns: number): number {
  const horizontalStep = columns === 1 ? 0 : 1;
  const steps: Partial<Record<GridKey, number>> = {
    ArrowLeft: -horizontalStep,
    ArrowRight: horizontalStep,
    ArrowUp: -columns,
    ArrowDown: columns,
  };
  return steps[key] ?? 0;
}

/** The option a key moves to, over the disabled ones; `index` when none. */
export function moveOption({
  enabled,
  index,
  key,
  columns,
}: MoveOptionParams): number {
  if (key === "Home") return Math.max(0, enabled.indexOf(true));
  if (key === "End") return Math.max(0, enabled.lastIndexOf(true));
  const step = optionStep(key, columns);
  if (step === 0) return index;
  let next = index + step;
  while (enabled[next] === false) next += step;
  return enabled[next] === true ? next : index;
}
