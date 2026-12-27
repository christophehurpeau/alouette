import type { ReactNode } from "react";
import { PickerOptions } from "./PickerOptions";
import { type DateRules, isoDateParts } from "./isoDate";

export interface CalendarYearsProps extends Pick<DateRules, "max" | "min"> {
  "aria-label": string;
  year: number;
  today: string;
  onPick: (year: number) => void;
}

const yearsBefore = 120;
const yearsAfter = 50;

function yearOf(date: string): number {
  return isoDateParts(date).year;
}

export function CalendarYears({
  "aria-label": ariaLabel,
  year,
  today,
  min,
  max,
  onPick,
}: CalendarYearsProps): ReactNode {
  const currentYear = yearOf(today);
  const firstYear =
    min === undefined ? Math.min(currentYear - yearsBefore, year) : yearOf(min);
  const lastYear =
    max === undefined ? Math.max(currentYear + yearsAfter, year) : yearOf(max);
  return (
    <PickerOptions
      focusOnMount
      columns={4}
      aria-label={ariaLabel}
      options={Array.from(
        { length: Math.max(0, lastYear - firstYear + 1) },
        (_, index) => ({
          value: firstYear + index,
          text: String(firstYear + index),
          disabled: false,
        }),
      )}
      selectedValue={year}
      currentValue={currentYear}
      onPick={onPick}
    />
  );
}
