import { useCallback, useState } from "react";
import { reportListGesture } from "./listGesture";

export interface UseControllableValueParams<TValue extends number | string> {
  value: TValue | undefined;
  defaultValue: TValue | undefined;
  onValueChange?: (value: TValue) => void;
}

export function useControllableValue<TValue extends number | string = string>({
  value: controlledValue,
  defaultValue,
  onValueChange,
}: UseControllableValueParams<TValue>): readonly [
  TValue | undefined,
  (next: TValue) => void,
] {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue ?? internalValue;
  const setValue = useCallback(
    (next: TValue) => {
      if (controlledValue === undefined) {
        setInternalValue(next);
      }
      if (next !== value) {
        // The setter is the user's: a value set by the user is a gesture.
        reportListGesture();
        onValueChange?.(next);
      }
    },
    [controlledValue, onValueChange, value],
  );
  return [value, setValue] as const;
}
