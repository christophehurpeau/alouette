import { type Weekday, addDays, toUTCDate, weekdayOffset } from "./isoDate";

export interface WeekdayLabel {
  short: string;
  long: string;
}

export interface DateLabels {
  /** `December 2026`. */
  month: (date: string) => string;
  /** `Friday, December 18, 2026`, the accessible name of a day. */
  day: (date: string) => string;
  /** From the first day of the week. */
  weekdays: WeekdayLabel[];
}

const anySunday = "2023-01-01";

export function createDateLabels(
  locale: string,
  weekStartsOn: Weekday,
): DateLabels {
  const createFormat = (
    options: Intl.DateTimeFormatOptions,
  ): ((date: string) => string) => {
    const formatter = new Intl.DateTimeFormat(locale, {
      calendar: "gregory",
      timeZone: "UTC",
      ...options,
    });
    return (date) => formatter.format(toUTCDate(date));
  };
  const shortWeekday = createFormat({ weekday: "short" });
  const longWeekday = createFormat({ weekday: "long" });
  const firstWeekday = addDays(
    anySunday,
    -weekdayOffset(anySunday, weekStartsOn),
  );
  return {
    month: createFormat({ month: "long", year: "numeric" }),
    day: createFormat({
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    weekdays: Array.from({ length: 7 }, (_, index) => {
      const date = addDays(firstWeekday, index);
      return { short: shortWeekday(date), long: longWeekday(date) };
    }),
  };
}
