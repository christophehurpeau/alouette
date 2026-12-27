import { CalendarDotsRegularIcon } from "alouette-icons/phosphor-icons/CalendarDots";
import { type ReactNode, useMemo } from "react";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { useControllableNullable } from "../../../core/useControllableNullable";
import type { CalendarOptions } from "./CalendarView";
import { PickerTriggerField } from "./PickerTriggerField";
import { RangeCalendar } from "./RangeCalendar";
import { type DateRange, isDateRange } from "./dateRange";
import { createDateTextFormat } from "./dateText";
import type { PickerFieldProps } from "./pickerField.shared";
import { splitCalendarOptions } from "./splitCalendarOptions";

export interface InputDateRangeProps extends CalendarOptions, PickerFieldProps {
  /** Controlled range, both days included; `null` when the field is empty. */
  value?: DateRange | null;
  /** Initial range for uncontrolled usage. */
  defaultValue?: DateRange | null;
  /** Called once both days are picked, never with half a range. */
  onValueChange?: (value: DateRange | null) => void;
  /** Defaults to the order of the locale, `DD/MM/YYYY – DD/MM/YYYY`. */
  placeholder?: string;
}

/**
 * A field holding a first and a last day, picked in a `RangeCalendar` that
 * closes once both are. Closing it sooner keeps the range the field had.
 */
export function InputDateRange({
  value: controlledValue,
  defaultValue,
  onValueChange,
  ...props
}: InputDateRangeProps): ReactNode {
  const { calendarOptions, fieldProps } = splitCalendarOptions(props);
  const { clearable, placeholder, ...triggerProps } = fieldProps;
  const { locale } = calendarOptions;
  const accent = useAccentOrInheritedOrBrand(props.accent);
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isDateRange,
  });
  const dateText = useMemo(() => createDateTextFormat(locale), [locale]);

  return (
    <PickerTriggerField
      {...triggerProps}
      text={
        value === null
          ? undefined
          : `${dateText.format(value.start)} – ${dateText.format(value.end)}`
      }
      placeholder={
        placeholder ?? `${dateText.placeholder} – ${dateText.placeholder}`
      }
      icon={<CalendarDotsRegularIcon />}
      renderPanel={({ closePanel }) => (
        <RangeCalendar
          {...calendarOptions}
          focusOnMount
          accent={accent}
          value={value}
          onValueChange={(range) => {
            setValue(range);
            closePanel();
          }}
        />
      )}
      onClear={
        clearable && value !== null
          ? () => {
              setValue(null);
            }
          : undefined
      }
    />
  );
}
