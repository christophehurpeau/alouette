import { type Weekday, addDays, addMonths, weekdayOffset } from "./isoDate";
import type { GridKey } from "./useGridFocus";

export interface MoveDateParams {
  date: string;
  key: GridKey;
  shiftKey: boolean;
  weekStartsOn: Weekday;
}

type DateMove = (params: Omit<MoveDateParams, "key">) => string;

const dateMoves: Record<GridKey, DateMove> = {
  ArrowLeft: ({ date }) => addDays(date, -1),
  ArrowRight: ({ date }) => addDays(date, 1),
  ArrowUp: ({ date }) => addDays(date, -7),
  ArrowDown: ({ date }) => addDays(date, 7),
  Home: ({ date, weekStartsOn }) =>
    addDays(date, -weekdayOffset(date, weekStartsOn)),
  End: ({ date, weekStartsOn }) =>
    addDays(date, 6 - weekdayOffset(date, weekStartsOn)),
  PageUp: ({ date, shiftKey }) => addMonths(date, shiftKey ? -12 : -1),
  PageDown: ({ date, shiftKey }) => addMonths(date, shiftKey ? 12 : 1),
};

/** The keyboard of the ARIA date grid. */
export function moveDate({ key, ...params }: MoveDateParams): string {
  return dateMoves[key](params);
}
