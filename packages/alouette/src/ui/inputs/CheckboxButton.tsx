import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { useControllableChecked } from "../../core/useControllableChecked";
import { ButtonPressable, type ButtonSize } from "../actions/Button";
import { AccentScope } from "../containers/AccentScope";
import { CheckboxIndicator } from "../selection/CheckboxIndicator";

export interface CheckboxButtonProps {
  /** The visible text, and the accessible name. */
  label: string;
  /** Controlled state. */
  checked?: boolean;
  /** Initial state for uncontrolled usage. Unchecked by default. */
  defaultChecked?: boolean;
  /** Called with the state the press asks for. */
  onValueChange?: (checked: boolean) => void;
  /**
   * The accent of the box, and of the ground once checked; unchecked, the
   * ground is neutral. Defaults to the inherited accent, or `brand` outside an
   * accent scope.
   */
  accent?: Accent;
  /** Height of the button, as on `Button`. Defaults to `md`. */
  size?: ButtonSize;
  /**
   * `outlined` where the `tonal` ground is the one behind it: unchecked on a
   * white panel (a `Modal`, the `AppHeader`), checked on an accented surface.
   */
  variant?: "outlined" | "tonal";
  disabled?: boolean;
  /**
   * The button is in error: it takes the danger accent and it is
   * `aria-invalid`. From `FormItem`'s render params, next to `describedBy`.
   */
  invalid?: boolean;
  /** Pins an interaction state. In a Storybook only. */
  forceStyle?: "focus" | "hover" | "press";
  className?: string;
  /** Names the button in place of `label`. */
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

/**
 * A setting turned on or off from among other buttons (a toolbar, a filter bar,
 * a header), applied at once and named by its own label. The box is there in
 * both states, empty then ticked, so it reads as something to check before it
 * is ever pressed, and the state is not told by color alone.
 *
 * A row of settings with the label on the other side is a `Switch`, a glyph that
 * tells its own state a `ToggleButton`, an answer sent with a form a `Checkbox`.
 */
export function CheckboxButton({
  label,
  checked: checkedProp,
  defaultChecked,
  onValueChange,
  accent: accentProp,
  variant = "tonal",
  disabled,
  invalid = false,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
  ...buttonProps
}: CheckboxButtonProps): ReactNode {
  const [checked, setChecked] = useControllableChecked({
    checked: checkedProp,
    defaultChecked,
    onValueChange,
  });
  const accent = useAccentOrInheritedOrBrand(invalid ? "danger" : accentProp);
  const fieldAriaProps = {
    "aria-invalid": invalid,
    "aria-describedby": ariaDescribedby,
    "aria-required": ariaRequired,
  };
  return (
    <ButtonPressable
      {...buttonProps}
      {...fieldAriaProps}
      role="checkbox"
      aria-checked={checked}
      aria-disabled={disabled === true}
      aria-label={label}
      variant={variant}
      accent={checked ? accent : "neutral"}
      disabled={disabled}
      text={label}
      // The unchecked ground is neutral: the box keeps the accent.
      indicator={
        <AccentScope accent={accent}>
          <CheckboxIndicator
            selected={checked}
            disabledInk="sharp"
            disabled={disabled}
          />
        </AccentScope>
      }
      onPress={() => {
        setChecked(!checked);
      }}
    />
  );
}
