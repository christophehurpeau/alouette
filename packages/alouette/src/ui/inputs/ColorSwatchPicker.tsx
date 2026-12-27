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
import { ColorSwatchContextProvider } from "./ColorSwatchContext";

/** No `accent`: the swatches are the only colors the group shows. */
export interface ColorSwatchPickerProps
  extends Omit<SelectionGroupProps, "accent">, SelectionFieldProps {
  "aria-label"?: string;
  /** Layout only: the swatches wrap in the width the group is given. */
  className?: string;
}

/** Picks one color among a fixed set of `ColorSwatch` children. */
export function ColorSwatchPicker({
  value,
  defaultValue,
  onValueChange,
  disabled,
  invalid,
  className,
  children,
  ...props
}: ColorSwatchPickerProps): ReactNode {
  const context = useSelectionValue({
    value,
    defaultValue,
    onValueChange,
    disabled,
  });
  const rovingFocusRef = useRovingFocus("radio");
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the swatches (and drop their focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : undefined}>
      <ColorSwatchContextProvider value={context}>
        <View
          ref={rovingFocusRef}
          role="radiogroup"
          className={twMerge("flex-row flex-wrap", className)}
          {...ariaInvalidProps}
          {...props}
        >
          {children}
        </View>
      </ColorSwatchContextProvider>
    </StableAccentScope>
  );
}
