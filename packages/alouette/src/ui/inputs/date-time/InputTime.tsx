import { ClockRegularIcon } from "alouette-icons/phosphor-icons/Clock";
import { type ReactNode, useMemo } from "react";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { useControllableNullable } from "../../../core/useControllableNullable";
import type { InputTimeProps } from "./InputTime.shared";
import { PickerTriggerField } from "./PickerTriggerField";
import { TimePicker } from "./TimePicker";
import { isIsoTime } from "./isoTime";
import { splitTimePickerOptions } from "./splitTimePickerOptions";
import { createTimeTextFormat } from "./timeText";

/**
 * A field holding a time of day, picked in a `TimePicker` and, on web, typed:
 * `14:30`, `1430`, `14h30` or `2:30 pm`. The value is always `HH:mm` over 24
 * hours.
 */
export function InputTime({
  value: controlledValue,
  defaultValue,
  onValueChange,
  openLabel: _openLabel,
  onTextErrorChange: _onTextErrorChange,
  onSubmitEditing: _onSubmitEditing,
  ...props
}: InputTimeProps): ReactNode {
  const { timePickerOptions, fieldProps } = splitTimePickerOptions(props);
  const {
    clearable,
    placeholder,
    doneLabel = "Done",
    ...triggerProps
  } = fieldProps;
  const { locale, hourCycle } = timePickerOptions;
  const accent = useAccentOrInheritedOrBrand(props.accent);
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isIsoTime,
  });
  const timeText = useMemo(
    () => createTimeTextFormat(locale, hourCycle),
    [locale, hourCycle],
  );

  return (
    <PickerTriggerField
      {...triggerProps}
      text={value === null ? undefined : timeText.format(value)}
      placeholder={placeholder ?? timeText.placeholder}
      doneLabel={doneLabel}
      icon={<ClockRegularIcon />}
      renderPanel={() => (
        <TimePicker
          {...timePickerOptions}
          focusOnMount
          accent={accent}
          value={value}
          onValueChange={setValue}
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
