import type { ReactNode } from "react";
import { StableAccentScope } from "../containers/StableAccentScope";
import { SegmentedBar } from "../selection/SegmentedBar";
import {
  type SegmentedVariant,
  type SelectionFieldProps,
  type SelectionGroupProps,
  useSelectionValue,
} from "../selection/SelectionContext";
import { useRovingFocus } from "../selection/useRovingFocus";
import { RadioContextProvider } from "./RadioContext";

export interface RadioButtonGroupProps
  extends SelectionGroupProps, SelectionFieldProps {
  /** Tightens the horizontal padding so many options fit on one row. */
  compact?: boolean;
  /**
   * `icon` renders the options as square icon-only chips in a pill-shaped bar;
   * each option's `label` stays its accessible name, so an option must carry an
   * `icon`.
   */
  variant?: SegmentedVariant;
}

export function RadioButtonGroup({
  value,
  defaultValue,
  onValueChange,
  accent,
  disabled,
  invalid,
  variant,
  compact,
  children,
  ...props
}: RadioButtonGroupProps): ReactNode {
  const context = useSelectionValue({
    value,
    defaultValue,
    onValueChange,
    disabled,
    compact,
    variant,
  });
  const rovingFocusRef = useRovingFocus("radio");
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the bar (and drop its focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : accent}>
      <RadioContextProvider value={context}>
        <SegmentedBar
          ref={rovingFocusRef}
          role="radiogroup"
          variant={variant}
          {...ariaInvalidProps}
          {...props}
        >
          {children}
        </SegmentedBar>
      </RadioContextProvider>
    </StableAccentScope>
  );
}
