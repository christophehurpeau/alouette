import type { CalendarOptions } from "./CalendarView";

interface SplitCalendarOptions<TProps extends CalendarOptions> {
  calendarOptions: CalendarOptions;
  fieldProps: Omit<TProps, keyof CalendarOptions>;
}

/** What a date field hands to its calendar, apart from what it keeps. */
export function splitCalendarOptions<TProps extends CalendarOptions>({
  locale,
  weekStartsOn,
  min,
  max,
  isDateDisabled,
  today,
  previousMonthLabel,
  nextMonthLabel,
  chooseYearLabel,
  ...fieldProps
}: TProps): SplitCalendarOptions<TProps> {
  return {
    calendarOptions: {
      locale,
      weekStartsOn,
      min,
      max,
      isDateDisabled,
      today,
      previousMonthLabel,
      nextMonthLabel,
      chooseYearLabel,
    },
    fieldProps,
  };
}
