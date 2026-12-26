import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import { StableAccentScope } from "../containers/StableAccentScope";
import { View } from "../primitives/View";
import {
  type SelectionFieldProps,
  type SelectionGroupProps,
  useSelectionValue,
} from "../selection/SelectionContext";
import { useRovingFocus } from "../selection/useRovingFocus";
import { RadioContextProvider } from "./RadioContext";

export interface RadioGroupProps
  extends SelectionGroupProps, SelectionFieldProps {
  /** The group is as wide as its widest option. In a column, `self-stretch`
   * makes it (and every row) fill its container, as a list in a dialog does;
   * in a row, `flex-1` shares the row's width. */
  className?: string;
}

export function RadioGroup({
  value,
  defaultValue,
  onValueChange,
  accent,
  disabled,
  invalid,
  className,
  children,
  ...props
}: RadioGroupProps): ReactNode {
  const context = useSelectionValue({
    value,
    defaultValue,
    onValueChange,
    disabled,
  });
  const rovingFocusRef = useRovingFocus("radio");
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the options (and drop their focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : accent}>
      <RadioContextProvider value={context}>
        <View
          ref={rovingFocusRef}
          role="radiogroup"
          className={twMerge("self-start", className)}
          {...ariaInvalidProps}
          {...props}
        >
          {children}
        </View>
      </RadioContextProvider>
    </StableAccentScope>
  );
}
