import type { TimePickerOptions } from "./TimePicker";
import type {
  PickerFieldProps,
  PickerTextFieldProps,
} from "./pickerField.shared";

export interface InputTimeProps
  extends TimePickerOptions, PickerFieldProps, PickerTextFieldProps {
  /**
   * Controlled time, `HH:mm` over 24 hours whatever the locale shows; `null`
   * (or `""`) when the field is empty.
   */
  value?: string | null;
  /** Initial time for uncontrolled usage. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Defaults to `HH:MM`, with the locale's AM where it counts twelve hours. */
  placeholder?: string;
  /** Defaults to "Choose a time". */
  openLabel?: string;
  /** Closes the picker, each press having set the time. Defaults to "Done". */
  doneLabel?: string;
}
