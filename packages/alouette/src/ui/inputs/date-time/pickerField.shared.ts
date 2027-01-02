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
  /**
   * Accent of the field, and of what is selected in its panel, which falls back
   * to `brand` outside an accent scope. Defaults to the inherited one.
   */
  accent?: AccentOrNeutral;
  /** Adds a press that empties the field to its panel. */
  clearable?: boolean;
  /** Defaults to "Clear". */
  clearLabel?: string;
  /** The user is done with the field: it lost the focus, or its panel closed. */
  onBlur?: () => void;
  ref?: Ref<Focusable>;
  /** Accessible name, for a field no visible label names. */
  "aria-label"?: string;
  /** Id of the visible label naming the field, `FormItem`'s `labelId`. */
  "aria-labelledby"?: string;
  /**
   * Ids of the texts describing the field, `FormItem`'s `describedBy`. Untyped
   * by react-native; web only in effect.
   */
  "aria-describedby"?: string;
  /** From `FormItem`'s render params. Web only in effect. */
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
  /**
   * Enter was pressed in the field, once its text has been read: submits a
   * form.
   */
  onSubmitEditing?: () => void;
}
