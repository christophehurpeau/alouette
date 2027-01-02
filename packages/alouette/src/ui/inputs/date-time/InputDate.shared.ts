import type { CalendarOptions } from "./CalendarView";
import type {
  PickerFieldProps,
  PickerTextFieldProps,
} from "./pickerField.shared";

export interface InputDateProps
  extends CalendarOptions, PickerFieldProps, PickerTextFieldProps {
  /** Controlled date, `YYYY-MM-DD`; `null` (or `""`) when the field is empty. */
  value?: string | null;
  /** Initial date for uncontrolled usage. */
  defaultValue?: string | null;
  /**
   * Called with the date picked or typed; `null` when the field is emptied, or
   * holds a text that is not a date.
   */
  onValueChange?: (value: string | null) => void;
  /** Defaults to the order of the locale, `DD/MM/YYYY`. */
  placeholder?: string;
  /** Defaults to "Choose a date". */
  openLabel?: string;
}
