export interface DateParts {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
}

/** 0 is Sunday, as `Date#getDay`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DateRules {
  /** First date that can be chosen, `YYYY-MM-DD`. */
  min?: string;
  /** Last date that can be chosen, `YYYY-MM-DD`. */
  max?: string;
  /** Excludes a date between `min` and `max` (a weekend, a booked day). */
  isDateDisabled?: (date: string) => boolean;
}

const isoDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const minYear = 1000;
const maxYear = 9999;
export const daysInWeek = 7;
export const calendarWeeks = 6;

const pad = (value: number): string => String(value).padStart(2, "0");

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function isoDateFromParts({
  year,
  month,
  day,
}: DateParts): string | null {
  if (year < minYear || year > maxYear) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function isIsoDate(value: string | null | undefined): value is string {
  const match = value ? isoDatePattern.exec(value) : null;
  if (!match) return false;
  const [, year, month, day] = match.map(Number) as [
    number,
    number,
    number,
    number,
  ];
  return isoDateFromParts({ year, month, day }) !== null;
}

export function isoDateParts(date: string): DateParts {
  const [year, month, day] = date.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  return { year, month, day };
}

export function toUTCDate(date: string): Date {
  const { year, month, day } = isoDateParts(date);
  return new Date(Date.UTC(year, month - 1, day));
}

/** The user's own calendar day, not the UTC one. */
export function localToday(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(date: string, days: number): string {
  const next = toUTCDate(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

/** Keeps the day, or takes the last one of a shorter month. */
export function addMonths(date: string, months: number): string {
  const { year, month, day } = isoDateParts(date);
  const monthIndex = year * 12 + (month - 1) + months;
  const nextYear = Math.floor(monthIndex / 12);
  const nextMonth = (monthIndex % 12) + 1;
  return `${nextYear}-${pad(nextMonth)}-${pad(Math.min(day, daysInMonth(nextYear, nextMonth)))}`;
}

export function withYear(date: string, year: number): string {
  return addMonths(date, (year - isoDateParts(date).year) * 12);
}

export function startOfMonth(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

export function endOfMonth(date: string): string {
  const { year, month } = isoDateParts(date);
  return `${date.slice(0, 7)}-${pad(daysInMonth(year, month))}`;
}

/** Days since the first day of the week, 0 to 6. */
export function weekdayOffset(date: string, weekStartsOn: Weekday): number {
  return (toUTCDate(date).getUTCDay() - weekStartsOn + daysInWeek) % daysInWeek;
}

/**
 * The weeks of the month of `date`, `null` standing for a day of another
 * month. Always six weeks, so a calendar keeps its height from one month to
 * the next.
 */
export function monthWeeks(
  date: string,
  weekStartsOn: Weekday,
): (string | null)[][] {
  const first = startOfMonth(date);
  const { year, month } = isoDateParts(first);
  const offset = weekdayOffset(first, weekStartsOn);
  const dayCount = daysInMonth(year, month);
  return Array.from({ length: calendarWeeks }, (_week, week) =>
    Array.from({ length: daysInWeek }, (_day, column) => {
      const index = week * daysInWeek + column - offset;
      return index < 0 || index >= dayCount ? null : addDays(first, index);
    }),
  );
}

export function clampDate(
  date: string,
  { min, max }: Pick<DateRules, "max" | "min">,
): string {
  if (min !== undefined && date < min) return min;
  if (max !== undefined && date > max) return max;
  return date;
}

export function isDateAvailable(
  date: string,
  { min, max, isDateDisabled }: DateRules,
): boolean {
  return clampDate(date, { min, max }) === date && !isDateDisabled?.(date);
}
