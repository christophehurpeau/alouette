import {
  ClockDuotoneIcon,
  ClockRegularIcon,
} from "alouette-icons/phosphor-icons/Clock";
import { type ReactNode, useMemo } from "react";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { useControllableNullable } from "../../../core/useControllableNullable";
import type { InputTimeProps } from "./InputTime.shared";
import { PickerTextField } from "./PickerTextField";
import { TimePicker } from "./TimePicker";
import { isIsoTime, isTimeAvailable } from "./isoTime";
import { splitTimePickerOptions } from "./splitTimePickerOptions";
import { createTimeTextFormat } from "./timeText";
import { useTextDraft } from "./useTextDraft";

export function InputTime({
  value: controlledValue,
  defaultValue,
  onValueChange,
  onTextErrorChange,
  ...props
}: InputTimeProps): ReactNode {
  const { timePickerOptions, fieldProps } = splitTimePickerOptions(props);
  const {
    clearable,
    invalid,
    placeholder,
    openLabel = "Choose a time",
    doneLabel = "Done",
    ...textFieldProps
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
  const { text, error, changeText, commitText, replaceValue } = useTextDraft({
    value,
    setValue,
    format: timeText.format,
    parse: timeText.parse,
    isAvailable: (time) => isTimeAvailable(time, timePickerOptions),
    onTextErrorChange,
  });

  return (
    <PickerTextField
      {...textFieldProps}
      text={text}
      invalid={invalid === true || error !== null}
      inputMode={timeText.hourCycle === "h23" ? "numeric" : "text"}
      placeholder={placeholder ?? timeText.placeholder}
      openLabel={openLabel}
      doneLabel={doneLabel}
      icon={<ClockRegularIcon />}
      activeIcon={<ClockDuotoneIcon />}
      renderPanel={() => (
        <TimePicker
          {...timePickerOptions}
          focusOnMount
          accent={accent}
          value={value}
          onValueChange={replaceValue}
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
