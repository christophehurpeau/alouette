import { endOfMonth, isIsoDate, startOfMonth } from "./isoDate";

/** Both days included, `YYYY-MM-DD`, `start` never after `end`. */
export interface DateRange {
  start: string;
  end: string;
}

export interface DayRangeState {
  /** The day is an end of the range, drawn filled. */
  endpoint: boolean;
  inRange: boolean;
  /** The band of the range starts, or restarts on a new week, on this day. */
  bandStart: boolean;
  bandEnd: boolean;
}

export function orderedRange(first: string, second: string): DateRange {
  return first <= second
    ? { start: first, end: second }
    : { start: second, end: first };
}

export function isDateRange(
  value: DateRange | null | undefined,
): value is DateRange {
  return (
    value != null &&
    isIsoDate(value.start) &&
    isIsoDate(value.end) &&
    value.start <= value.end
  );
}

export interface DayRangeStateParams {
  date: string;
  range: DateRange | null;
  /** The days already picked; the other end of `range` is only a preview. */
  pickedDates: readonly string[];
  /** 0 to 6, the column of the day in its week. */
  column: number;
}

export function dayRangeState({
  date,
  range,
  pickedDates,
  column,
}: DayRangeStateParams): DayRangeState {
  const inRange = range !== null && date >= range.start && date <= range.end;
  return {
    endpoint: pickedDates.includes(date),
    inRange,
    bandStart:
      inRange &&
      (date === range.start || column === 0 || date === startOfMonth(date)),
    bandEnd:
      inRange &&
      (date === range.end || column === 6 || date === endOfMonth(date)),
  };
}
