export type StepStatus = "completed" | "current" | "error" | "upcoming";

/** What a step may say of itself; the rest follows from its position. */
export type StepStatusOverride = Extract<StepStatus, "completed" | "error">;

export interface StepStateParams {
  index: number;
  /** `-1` when no step matches the value: the sequence has not started. */
  currentIndex: number;
  override?: StepStatusOverride;
}

export interface StepState {
  /** The step the user is on, whatever its status: it may be in error. */
  current: boolean;
  status: StepStatus;
  /** The connector after the step is filled. */
  passed: boolean;
}

export function resolveStepState({
  index,
  currentIndex,
  override,
}: StepStateParams): StepState {
  const current = index === currentIndex;
  const before = index < currentIndex;
  const positionStatus = before ? "completed" : "upcoming";
  return {
    current,
    status: override ?? (current ? "current" : positionStatus),
    // A step in error is still behind the user, so the line goes through it.
    passed: before || override === "completed",
  };
}

/** Screen width under which a horizontal sequence shows its markers only. */
export type StepsCollapse = "lg" | "md" | "sm";

/** Each title keeps about 110px, room for a common word at `text-sm`. */
export function stepsCollapse(total: number): StepsCollapse {
  if (total <= 4) return "sm";
  return total <= 6 ? "md" : "lg";
}
