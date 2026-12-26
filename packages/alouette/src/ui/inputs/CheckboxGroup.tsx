import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import { StableAccentScope } from "../containers/StableAccentScope";
import { View } from "../primitives/View";
import {
  type MultiSelectionGroupProps,
  useMultiSelectionValue,
} from "../selection/MultiSelectionContext";
import { CheckboxContextProvider } from "./CheckboxContext";

export interface CheckboxGroupProps extends MultiSelectionGroupProps {
  /** The group is as wide as its widest option. In a column, `self-stretch`
   * makes it (and every row) fill its container, as a list in a dialog does;
   * in a row, `flex-1` shares the row's width. */
  className?: string;
}

export function CheckboxGroup({
  values,
  defaultValues,
  onValuesChange,
  accent,
  disabled,
  invalid,
  className,
  children,
  ...props
}: CheckboxGroupProps): ReactNode {
  const context = useMultiSelectionValue({
    values,
    defaultValues,
    onValuesChange,
    disabled,
  });

  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the options (and drop their focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : accent}>
      <CheckboxContextProvider value={context}>
        <View
          role="group"
          {...ariaInvalidProps}
          className={twMerge("self-start", className)}
          {...props}
        >
          {children}
        </View>
      </CheckboxContextProvider>
    </StableAccentScope>
  );
}
