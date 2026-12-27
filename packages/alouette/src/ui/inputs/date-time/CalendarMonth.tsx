import type { ReactNode } from "react";
import { tv } from "../../../core/tv";
import { useChangeDirection } from "../../../core/useChangeDirection";
import { Text } from "../../primitives/Text";
import { View } from "../../primitives/View";
import { CalendarDay, calendarCellClassName } from "./CalendarDay";
import { moveDate } from "./calendarKeys";
import type { DateLabels } from "./dateLabels";
import { type DateRange, dayRangeState } from "./dateRange";
import {
  type DateRules,
  type Weekday,
  clampDate,
  isDateAvailable,
  isoDateParts,
  monthWeeks,
} from "./isoDate";
import { useGridFocus } from "./useGridFocus";

/** In px; the years take the height of the whole month. */
export const weekdayRowHeight = 28;

const weeksVariants = tv({
  variants: {
    change: {
      none: "",
      increase: "animate-page-next",
      decrease: "animate-page-previous",
    },
  },
});

export interface CalendarMonthProps extends DateRules {
  /** The day holding the Tab stop; its month is the one shown. */
  focusedDate: string;
  labels: DateLabels;
  weekStartsOn: Weekday;
  today: string;
  range: DateRange | null;
  pickedDates: readonly string[];
  multiselectable: boolean;
  focusOnMount: boolean;
  onFocusedDateChange: (date: string) => void;
  onPick: (date: string) => void;
  onHoverDate?: (date: string) => void;
}

export function CalendarMonth({
  focusedDate,
  labels,
  weekStartsOn,
  today,
  range,
  pickedDates,
  multiselectable,
  focusOnMount,
  min,
  max,
  isDateDisabled,
  onFocusedDateChange,
  onPick,
  onHoverDate,
}: CalendarMonthProps): ReactNode {
  const { gridRef, getTabIndex } = useGridFocus({
    tabStop: focusedDate,
    focusOnMount,
    onMoveKey: (key, shiftKey) => {
      const next = clampDate(
        moveDate({ date: focusedDate, key, shiftKey, weekStartsOn }),
        { min, max },
      );
      if (next === focusedDate) return false;
      onFocusedDateChange(next);
      return true;
    },
  });
  const { year, month } = isoDateParts(focusedDate);
  const monthPosition = year * 12 + month;
  const change = useChangeDirection(monthPosition);
  const multiselectableProps = { "aria-multiselectable": multiselectable };

  return (
    <View
      ref={gridRef}
      role="grid"
      aria-label={labels.month(focusedDate)}
      {...multiselectableProps}
    >
      <View
        role="row"
        className="flex-row"
        style={{ height: weekdayRowHeight }}
      >
        {labels.weekdays.map((weekday) => (
          <View
            key={weekday.long}
            role="columnheader"
            aria-label={weekday.long}
            className="flex-1 flex-center"
          >
            <Text numberOfLines={1} className="text-xs text-muted">
              {weekday.short}
            </Text>
          </View>
        ))}
      </View>
      <View
        key={monthPosition}
        role="rowgroup"
        className={weeksVariants({ change })}
      >
        {monthWeeks(focusedDate, weekStartsOn).map((week, weekIndex) => (
          // oxlint-disable-next-line react/no-array-index-key -- the six weeks are positions, some of them empty
          <View key={weekIndex} role="row" className="flex-row">
            {week.map((date, column) =>
              date === null ? (
                // oxlint-disable-next-line react/no-array-index-key -- same
                <View key={column} className={calendarCellClassName} />
              ) : (
                <CalendarDay
                  key={date}
                  date={date}
                  label={labels.day(date)}
                  rangeState={dayRangeState({
                    date,
                    range,
                    pickedDates,
                    column,
                  })}
                  today={date === today}
                  disabled={
                    !isDateAvailable(date, { min, max, isDateDisabled })
                  }
                  tabIndex={getTabIndex(date)}
                  onPress={() => {
                    onPick(date);
                  }}
                  onHoverIn={
                    onHoverDate
                      ? () => {
                          onHoverDate(date);
                        }
                      : undefined
                  }
                />
              ),
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
