import { useState } from "react";

export type ChangeDirection = "decrease" | "increase" | "none";

/** `none` to or from NaN, which is neither above nor below a number. */
function getDirection(value: number, previous: number): ChangeDirection {
  if (value > previous) return "increase";
  return value < previous ? "decrease" : "none";
}

/** `none` until the value changes: one there from the mount stands still. */
export function useChangeDirection(value: number): ChangeDirection {
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState<ChangeDirection>("none");
  // Not `!==`: NaN differs from itself, which would set the state forever.
  if (!Object.is(value, previous)) {
    setPrevious(value);
    setDirection(getDirection(value, previous));
  }
  return direction;
}
