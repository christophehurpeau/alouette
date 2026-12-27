import { type ReactNode, useState } from "react";
import { useControllableNullable } from "../../../core/useControllableNullable";
import { type CalendarBaseProps, CalendarView } from "./CalendarView";
import { type DateRange, isDateRange, orderedRange } from "./dateRange";

export interface RangeCalendarProps extends CalendarBaseProps {
  /** Controlled range; `null` when none is chosen. */
  value?: DateRange | null;
  /** Initial range for uncontrolled usage. */
  defaultValue?: DateRange | null;
  /** Called once both days are picked, never with half a range. */
  onValueChange?: (value: DateRange | null) => void;
}

/**
 * A month to pick a first and a last day from, in either order. Disabled days
 * cannot end the range, but it may span them. In a form, `InputDateRange`
 * opens it from a field.
 */
export function RangeCalendar({
  value: controlledValue,
  defaultValue,
  onValueChange,
  ...props
}: RangeCalendarProps): ReactNode {
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isDateRange,
  });
  const [firstPick, setFirstPick] = useState<string | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const shownRange =
    firstPick === null
      ? value
      : orderedRange(firstPick, hoveredDate ?? firstPick);
  const pickedDates = ((): string[] => {
    if (firstPick !== null) return [firstPick];
    return value === null ? [] : [value.start, value.end];
  })();

  return (
    <CalendarView
      {...props}
      multiselectable
      range={shownRange}
      pickedDates={pickedDates}
      onPick={(date) => {
        setHoveredDate(null);
        if (firstPick === null) {
          setFirstPick(date);
          return;
        }
        setFirstPick(null);
        setValue(orderedRange(firstPick, date));
      }}
      onHoverDate={firstPick === null ? undefined : setHoveredDate}
    />
  );
}
