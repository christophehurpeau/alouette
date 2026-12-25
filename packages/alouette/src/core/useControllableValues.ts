import { useCallback, useState } from "react";
import { reportListGesture } from "./listGesture";

export interface UseControllableValuesParams {
  values: readonly string[] | undefined;
  defaultValues: readonly string[] | undefined;
  onValuesChange?: (values: string[]) => void;
}

const emptyValues: readonly string[] = [];

export function useControllableValues({
  values: controlledValues,
  defaultValues,
  onValuesChange,
}: UseControllableValuesParams): readonly [
  readonly string[],
  (value: string) => void,
  (values: string[]) => void,
] {
  const [internalValues, setInternalValues] = useState(
    defaultValues ?? emptyValues,
  );
  const values = controlledValues ?? internalValues;
  const setValues = useCallback(
    (next: string[]) => {
      if (controlledValues === undefined) {
        setInternalValues(next);
      }
      // The change is the user's: a value set by the user is a gesture.
      reportListGesture();
      onValuesChange?.(next);
    },
    [controlledValues, onValuesChange],
  );
  const toggle = useCallback(
    (value: string) => {
      setValues(
        values.includes(value)
          ? values.filter((current) => current !== value)
          : [...values, value],
      );
    },
    [setValues, values],
  );
  return [values, toggle, setValues] as const;
}
