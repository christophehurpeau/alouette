import { useState } from "react";

export type ChangeDirection = "decrease" | "increase" | "none";

/** `none` until the value changes: one there from the mount stands still. */
export function useChangeDirection(value: number): ChangeDirection {
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState<ChangeDirection>("none");
  if (value !== previous) {
    setPrevious(value);
    setDirection(value > previous ? "increase" : "decrease");
  }
  return direction;
}
