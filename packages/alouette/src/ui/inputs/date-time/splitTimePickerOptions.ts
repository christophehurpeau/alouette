import type { TimePickerOptions } from "./TimePicker";

interface SplitTimePickerOptions<TProps extends TimePickerOptions> {
  timePickerOptions: TimePickerOptions;
  fieldProps: Omit<TProps, keyof TimePickerOptions>;
}

/** What a time field hands to its picker, apart from what it keeps. */
export function splitTimePickerOptions<TProps extends TimePickerOptions>({
  locale,
  hourCycle,
  min,
  max,
  minuteStep,
  hoursLabel,
  minutesLabel,
  periodLabel,
  ...fieldProps
}: TProps): SplitTimePickerOptions<TProps> {
  return {
    timePickerOptions: {
      locale,
      hourCycle,
      min,
      max,
      minuteStep,
      hoursLabel,
      minutesLabel,
      periodLabel,
    },
    fieldProps,
  };
}
