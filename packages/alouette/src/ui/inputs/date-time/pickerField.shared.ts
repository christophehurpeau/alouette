import type { Ref } from "react";
import type { AccentOrNeutral } from "../../../core/AlouetteConfig";
import type { Focusable } from "./usePanelFocus";

/**
 * Why a typed text is not a value: it is not a date or a time, or it is one
 * that cannot be chosen (`min`, `max`, `isDateDisabled`).
 */
export type PickerTextError = "unavailable" | "unreadable";

export interface PickerFieldProps {
  placeholder?: string;
  disabled?: boolean;
  /**
   * The field is in error, as on `InputText`. From `FormItem`'s render params,
   * next to `describedBy`.
   */
  invalid?: boolean;
  accent?: AccentOrNeutral;
  /** Adds a press that empties the field to its panel. */
  clearable?: boolean;
  /** Defaults to "Clear". */
  clearLabel?: string;
  /** The user is done with the field: it lost the focus, or its panel closed. */
  onBlur?: () => void;
  ref?: Ref<Focusable>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Web only in effect, like on `InputText`. */
  "aria-describedby"?: string;
  "aria-required"?: boolean;
  testID?: string;
}

/** Web only in effect: native fields are pressed, not typed in. */
export interface PickerTextFieldProps {
  /** Names the icon button that opens the picker. */
  openLabel?: string;
  /**
   * The text left in the field became an error, or stopped being one. The
   * value is `null` meanwhile and the field shows itself invalid; a form reads
   * it to refuse the submission. Called before `onValueChange`.
   */
  onTextErrorChange?: (error: PickerTextError | null) => void;
  onSubmitEditing?: () => void;
}
