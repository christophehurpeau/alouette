import type { ReactNode } from "react";
import { useControllableNullable } from "../../../core/useControllableNullable";
import { type CalendarBaseProps, CalendarView } from "./CalendarView";
import { isIsoDate } from "./isoDate";

export interface CalendarProps extends CalendarBaseProps {
  /** Controlled date, `YYYY-MM-DD`; `null` when none is chosen. */
  value?: string | null;
  /** Initial date for uncontrolled usage. */
  defaultValue?: string | null;
  /** Called with the day picked, when it is another one. */
  onValueChange?: (value: string | null) => void;
}

/**
 * A month to pick one day from, always in view. In a form, `InputDate` opens
 * it from a field.
 */
export function Calendar({
  value: controlledValue,
  defaultValue,
  onValueChange,
  ...props
}: CalendarProps): ReactNode {
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isIsoDate,
  });
  return (
    <CalendarView
      {...props}
      multiselectable={false}
      range={null}
      pickedDates={value === null ? [] : [value]}
      onPick={setValue}
    />
  );
}
