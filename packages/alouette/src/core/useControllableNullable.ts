import { useCallback, useState } from "react";
import { reportListGesture } from "./listGesture";

export interface UseControllableNullableParams<TValue> {
  /** `undefined` leaves the value uncontrolled; `null` is an empty one. */
  value: TValue | null | undefined;
  defaultValue: TValue | null | undefined;
  onValueChange?: (value: TValue | null) => void;
  /** A value failing it (a form's `""`) is an empty one. */
  isValid: (value: TValue | null | undefined) => value is TValue;
}

export function useControllableNullable<TValue>({
  value: controlledValue,
  defaultValue,
  onValueChange,
  isValid,
}: UseControllableNullableParams<TValue>): readonly [
  TValue | null,
  (next: TValue | null) => void,
] {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const rawValue =
    controlledValue === undefined ? internalValue : controlledValue;
  const value = isValid(rawValue) ? rawValue : null;
  const setValue = useCallback(
    (next: TValue | null) => {
      if (controlledValue === undefined) setInternalValue(next);
      if (next === value) return;
      reportListGesture();
      onValueChange?.(next);
    },
    [controlledValue, onValueChange, value],
  );
  return [value, setValue] as const;
}
