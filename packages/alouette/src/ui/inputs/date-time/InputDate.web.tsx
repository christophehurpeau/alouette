import {
  CalendarBlankDuotoneIcon,
  CalendarBlankRegularIcon,
} from "alouette-icons/phosphor-icons/CalendarBlank";
import { type ReactNode, useMemo } from "react";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { useControllableNullable } from "../../../core/useControllableNullable";
import { CalendarView } from "./CalendarView";
import type { InputDateProps } from "./InputDate.shared";
import { PickerTextField } from "./PickerTextField";
import { createDateTextFormat } from "./dateText";
import { isDateAvailable, isIsoDate } from "./isoDate";
import { splitCalendarOptions } from "./splitCalendarOptions";
import { useTextDraft } from "./useTextDraft";

export function InputDate({
  value: controlledValue,
  defaultValue,
  onValueChange,
  onTextErrorChange,
  ...props
}: InputDateProps): ReactNode {
  const { calendarOptions, fieldProps } = splitCalendarOptions(props);
  const {
    clearable,
    invalid,
    placeholder,
    openLabel = "Choose a date",
    ...textFieldProps
  } = fieldProps;
  const { locale } = calendarOptions;
  const accent = useAccentOrInheritedOrBrand(props.accent);
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isIsoDate,
  });
  const dateText = useMemo(() => createDateTextFormat(locale), [locale]);
  const { text, error, changeText, commitText, replaceValue } = useTextDraft({
    value,
    setValue,
    format: dateText.format,
    parse: dateText.parse,
    isAvailable: (date) => isDateAvailable(date, calendarOptions),
    onTextErrorChange,
  });

  return (
    <PickerTextField
      {...textFieldProps}
      text={text}
      invalid={invalid === true || error !== null}
      inputMode="numeric"
      placeholder={placeholder ?? dateText.placeholder}
      openLabel={openLabel}
      icon={<CalendarBlankRegularIcon />}
      activeIcon={<CalendarBlankDuotoneIcon />}
      renderPanel={({ closePanel }) => (
        <CalendarView
          {...calendarOptions}
          focusOnMount
          accent={accent}
          multiselectable={false}
          range={null}
          pickedDates={value === null ? [] : [value]}
          onPick={(date) => {
            replaceValue(date);
            closePanel();
          }}
        />
      )}
      onChangeText={changeText}
      onCommitText={commitText}
      onClear={
        clearable && text !== ""
          ? () => {
              replaceValue(null);
            }
          : undefined
      }
    />
  );
}
