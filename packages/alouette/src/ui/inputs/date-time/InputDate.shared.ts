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
  onValueChange?: (value: string | null) => void;
  /** Defaults to the order of the locale, `DD/MM/YYYY`. */
  placeholder?: string;
  /** Defaults to "Choose a date". */
  openLabel?: string;
}
