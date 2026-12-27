import { CalendarBlankRegularIcon } from "alouette-icons/phosphor-icons/CalendarBlank";
import { type ReactNode, useMemo } from "react";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { useControllableNullable } from "../../../core/useControllableNullable";
import { CalendarView } from "./CalendarView";
import type { InputDateProps } from "./InputDate.shared";
import { PickerTriggerField } from "./PickerTriggerField";
import { createDateTextFormat } from "./dateText";
import { isIsoDate } from "./isoDate";
import { splitCalendarOptions } from "./splitCalendarOptions";

/**
 * A field holding one date, picked in a `Calendar` and, on web, typed in the
 * order of the locale. The value is a `YYYY-MM-DD` string, never a `Date`,
 * which stands for an instant and moves by a day between time zones.
 */
export function InputDate({
  value: controlledValue,
  defaultValue,
  onValueChange,
  openLabel: _openLabel,
  onTextErrorChange: _onTextErrorChange,
  onSubmitEditing: _onSubmitEditing,
  ...props
}: InputDateProps): ReactNode {
  const { calendarOptions, fieldProps } = splitCalendarOptions(props);
  const { clearable, placeholder, ...triggerProps } = fieldProps;
  const { locale } = calendarOptions;
  const accent = useAccentOrInheritedOrBrand(props.accent);
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isIsoDate,
  });
  const dateText = useMemo(() => createDateTextFormat(locale), [locale]);

  return (
    <PickerTriggerField
      {...triggerProps}
      text={value === null ? undefined : dateText.format(value)}
      placeholder={placeholder ?? dateText.placeholder}
      icon={<CalendarBlankRegularIcon />}
      renderPanel={({ closePanel }) => (
        <CalendarView
          {...calendarOptions}
          focusOnMount
          accent={accent}
          multiselectable={false}
          range={null}
          pickedDates={value === null ? [] : [value]}
          onPick={(date) => {
            setValue(date);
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
