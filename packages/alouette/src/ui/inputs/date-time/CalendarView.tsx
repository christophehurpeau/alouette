import { type ReactNode, useMemo, useState } from "react";
import { controlHeightsPx } from "../../../controlSizes";
import type { AccentOrNeutral } from "../../../core/AlouetteConfig";
import { useDensity } from "../../../core/DensityContext";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { AccentScope } from "../../containers/AccentScope";
import { View } from "../../primitives/View";
import { CalendarHeader } from "./CalendarHeader";
import { CalendarMonth, weekdayRowHeight } from "./CalendarMonth";
import { CalendarYears } from "./CalendarYears";
import { createDateLabels } from "./dateLabels";
import type { DateRange } from "./dateRange";
import {
  type DateRules,
  type Weekday,
  addDays,
  addMonths,
  calendarWeeks,
  clampDate,
  daysInWeek,
  endOfMonth,
  isoDateParts,
  localToday,
  startOfMonth,
  withYear,
} from "./isoDate";

export interface CalendarOptions extends DateRules {
  /** BCP 47 tag the dates are written in (`fr-FR`), the app's own. */
  locale: string;
  /** 0 is Sunday. Defaults to 1, Monday. */
  weekStartsOn?: Weekday;
  /**
   * The day marked as today, `YYYY-MM-DD`. Defaults to the user's; pass it
   * where the server renders the calendar, whose day may be another one.
   */
  today?: string;
  /** Defaults to "Previous month". */
  previousMonthLabel?: string;
  /** Defaults to "Next month". */
  nextMonthLabel?: string;
  /** Names the press on the month that lists the years. Defaults to "choose a year". */
  chooseYearLabel?: string;
}

export interface CalendarBaseProps extends CalendarOptions {
  /**
   * Accent of what is selected. Defaults to the inherited accent, or `brand`
   * outside an accent scope.
   */
  accent?: AccentOrNeutral;
  /** Accessible name, unless a visible title gives it (`aria-labelledby`). */
  "aria-label"?: string;
  /** Id of the visible title naming it. */
  "aria-labelledby"?: string;
  /** Focuses the selected day on mount, for a calendar in a popover. Web only. */
  focusOnMount?: boolean;
}

export interface CalendarViewProps extends CalendarBaseProps {
  /** Filled in the grid, the calendar opening on the first of them. */
  pickedDates: readonly string[];
  range: DateRange | null;
  multiselectable: boolean;
  onPick: (date: string) => void;
  onHoverDate?: (date: string) => void;
}

/** The month, its navigation and its years, under `Calendar` and `RangeCalendar`. */
export function CalendarView({
  locale,
  weekStartsOn = 1,
  min,
  max,
  isDateDisabled,
  today = localToday(),
  previousMonthLabel = "Previous month",
  nextMonthLabel = "Next month",
  chooseYearLabel = "choose a year",
  accent,
  focusOnMount = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  pickedDates,
  range,
  multiselectable,
  onPick,
  onHoverDate,
}: CalendarViewProps): ReactNode {
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  const rowHeight = controlHeightsPx[useDensity()].md;
  const labels = useMemo(
    () => createDateLabels(locale, weekStartsOn),
    [locale, weekStartsOn],
  );
  const [focusedDate, setFocusedDate] = useState(() =>
    clampDate(pickedDates[0] ?? today, { min, max }),
  );
  const [choosingYear, setChoosingYear] = useState(false);
  const [yearsToggled, setYearsToggled] = useState(false);
  // Still on mount: a calendar in a popover arrives with its panel.
  const viewClassName = yearsToggled ? "animate-fade-in" : undefined;
  const [focusMonthOnMount, setFocusMonthOnMount] = useState(focusOnMount);

  // A value set from outside is shown; a day just pressed is already.
  const pickedKey = pickedDates.join(" ");
  const [shownPickedKey, setShownPickedKey] = useState(pickedKey);
  if (pickedKey !== shownPickedKey) {
    setShownPickedKey(pickedKey);
    if (pickedDates[0] !== undefined && !pickedDates.includes(focusedDate)) {
      setFocusedDate(pickedDates[0]);
    }
  }

  const showMonth = (months: number): void => {
    setFocusedDate(clampDate(addMonths(focusedDate, months), { min, max }));
  };

  return (
    <AccentScope accent={resolvedAccent}>
      <View
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className="self-center max-w-full"
        style={{ width: daysInWeek * rowHeight }}
      >
        <CalendarHeader
          monthLabel={labels.month(focusedDate)}
          choosingYear={choosingYear}
          previousMonthDisabled={
            min !== undefined && startOfMonth(focusedDate) <= min
          }
          nextMonthDisabled={
            max !== undefined && addDays(endOfMonth(focusedDate), 1) > max
          }
          previousMonthLabel={previousMonthLabel}
          nextMonthLabel={nextMonthLabel}
          chooseYearLabel={chooseYearLabel}
          onPreviousMonth={() => {
            showMonth(-1);
          }}
          onNextMonth={() => {
            showMonth(1);
          }}
          onToggleYears={() => {
            setFocusMonthOnMount(false);
            setChoosingYear(!choosingYear);
            setYearsToggled(true);
          }}
        />
        {choosingYear ? (
          <View
            key="years"
            className={viewClassName}
            style={{ height: weekdayRowHeight + calendarWeeks * rowHeight }}
          >
            <CalendarYears
              aria-label={chooseYearLabel}
              year={isoDateParts(focusedDate).year}
              today={today}
              min={min}
              max={max}
              onPick={(year) => {
                setFocusedDate(
                  clampDate(withYear(focusedDate, year), { min, max }),
                );
                setFocusMonthOnMount(true);
                setChoosingYear(false);
              }}
            />
          </View>
        ) : (
          <View key="month" className={viewClassName}>
            <CalendarMonth
              focusedDate={focusedDate}
              labels={labels}
              weekStartsOn={weekStartsOn}
              today={today}
              range={range}
              pickedDates={pickedDates}
              multiselectable={multiselectable}
              focusOnMount={focusMonthOnMount}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              onFocusedDateChange={(date) => {
                setFocusedDate(date);
                onHoverDate?.(date);
              }}
              onPick={(date) => {
                setFocusedDate(date);
                onPick(date);
              }}
              onHoverDate={onHoverDate}
            />
          </View>
        )}
      </View>
    </AccentScope>
  );
}
