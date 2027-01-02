import { type ReactNode, useMemo } from "react";
import type { AccentOrNeutral } from "../../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { useControllableNullable } from "../../../core/useControllableNullable";
import { AccentScope } from "../../containers/AccentScope";
import { View } from "../../primitives/View";
import { type PickerOption, PickerOptions } from "./PickerOptions";
import {
  type TimeParts,
  type TimeRules,
  clampTime,
  isHourAvailable,
  isIsoTime,
  isTimeAvailable,
  isoTimeFromParts,
  isoTimeParts,
  minuteOptions,
} from "./isoTime";
import {
  type DayPeriod,
  type HourCycle,
  createTimeTextFormat,
  hourFromPeriod,
  hourInPeriod,
  periodOf,
} from "./timeText";

export interface TimePickerOptions extends TimeRules {
  /** BCP 47 tag, the app's own: decides between 14:30 and 2:30 PM. */
  locale: string;
  /** Overrides the hour cycle of the locale. */
  hourCycle?: HourCycle;
  /**
   * Minutes between two options: 1 for an exact time, 15 for a slot. Native
   * offers no other minute; on web `InputTime` takes any typed one.
   */
  minuteStep: number;
  /** Defaults to "Hours". */
  hoursLabel?: string;
  /** Defaults to "Minutes". */
  minutesLabel?: string;
  /** Names the AM / PM column. Defaults to "AM or PM". */
  periodLabel?: string;
}

export interface TimePickerProps extends TimePickerOptions {
  /** Controlled time, `HH:mm` over 24 hours; `null` when none is chosen. */
  value?: string | null;
  /** Initial time for uncontrolled usage. */
  defaultValue?: string | null;
  /** Called at each press, an hour picked first being on the hour. */
  onValueChange?: (value: string | null) => void;
  /**
   * Accent of what is selected. Defaults to the inherited accent, or `brand`
   * outside an accent scope.
   */
  accent?: AccentOrNeutral;
  /** Accessible name, unless a visible title gives it (`aria-labelledby`). */
  "aria-label"?: string;
  /** Id of the visible title naming it. */
  "aria-labelledby"?: string;
  /** Focuses the selected hour on mount, for a picker in a popover. Web only. */
  focusOnMount?: boolean;
}

const hoursInPeriod = 12;
const allHours = Array.from({ length: 24 }, (_, hour) => hour);
const periodValue = (period: DayPeriod): number => (period === "am" ? 0 : 1);
const twoDigits = (value: number): string => String(value).padStart(2, "0");

/**
 * A column of hours and one of minutes, and one of AM and PM where the locale
 * counts twelve hours. In a form, `InputTime` opens it from a field.
 */
export function TimePicker({
  value: controlledValue,
  defaultValue,
  onValueChange,
  locale,
  hourCycle: forcedHourCycle,
  min,
  max,
  minuteStep,
  hoursLabel = "Hours",
  minutesLabel = "Minutes",
  periodLabel = "AM or PM",
  accent,
  focusOnMount = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: TimePickerProps): ReactNode {
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isIsoTime,
  });
  const { hourCycle, periodLabels } = useMemo(
    () => createTimeTextFormat(locale, forcedHourCycle),
    [locale, forcedHourCycle],
  );
  const rules = { min, max };
  const selected = value === null ? undefined : isoTimeParts(value);
  const base = selected ?? isoTimeParts(clampTime("00:00", rules));
  const period = periodOf(base.hour);

  const pick = (parts: Partial<TimeParts>): void => {
    const time = isoTimeFromParts({ ...base, ...parts });
    if (time !== null) setValue(clampTime(time, rules));
  };

  // A twelve-hour list keeps its values, 0 to 11, from one period to the other.
  const hourValue = (hour: number): number =>
    hourCycle === "h23" ? hour : hour % hoursInPeriod;
  const hourOptions = allHours
    .filter((hour) => hourCycle === "h23" || periodOf(hour) === period)
    .map((hour): PickerOption => ({
      value: hourValue(hour),
      text: hourCycle === "h23" ? twoDigits(hour) : String(hourInPeriod(hour)),
      disabled: !isHourAvailable(hour, rules),
    }));
  const isPeriodAvailable = (candidate: DayPeriod): boolean =>
    allHours.some(
      (hour) => periodOf(hour) === candidate && isHourAvailable(hour, rules),
    );

  return (
    <AccentScope accent={resolvedAccent}>
      <View
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className="flex-row self-center gap-xs"
      >
        <PickerOptions
          columns={1}
          aria-label={hoursLabel}
          options={hourOptions}
          selectedValue={selected ? hourValue(selected.hour) : undefined}
          initialValue={hourValue(base.hour)}
          focusOnMount={focusOnMount}
          className="max-h-[240px]"
          onPick={(picked) => {
            pick({
              hour:
                hourCycle === "h23" ? picked : hourFromPeriod(picked, period),
              minute: selected?.minute ?? 0,
            });
          }}
        />
        <PickerOptions
          columns={1}
          aria-label={minutesLabel}
          options={minuteOptions(minuteStep, selected?.minute).map(
            (minute) => ({
              value: minute,
              text: twoDigits(minute),
              disabled: !isTimeAvailable(
                `${twoDigits(base.hour)}:${twoDigits(minute)}`,
                rules,
              ),
            }),
          )}
          selectedValue={selected?.minute}
          focusOnMount={false}
          className="max-h-[240px]"
          onPick={(minute) => {
            pick({ minute });
          }}
        />
        {hourCycle === "h23" ? null : (
          <PickerOptions
            columns={1}
            aria-label={periodLabel}
            options={[
              {
                value: periodValue("am"),
                text: periodLabels.am,
                disabled: !isPeriodAvailable("am"),
              },
              {
                value: periodValue("pm"),
                text: periodLabels.pm,
                disabled: !isPeriodAvailable("pm"),
              },
            ]}
            selectedValue={selected ? periodValue(period) : undefined}
            focusOnMount={false}
            className="max-h-[240px]"
            onPick={(picked) => {
              pick({
                hour: hourFromPeriod(
                  base.hour,
                  picked === periodValue("am") ? "am" : "pm",
                ),
              });
            }}
          />
        )}
      </View>
    </AccentScope>
  );
}
