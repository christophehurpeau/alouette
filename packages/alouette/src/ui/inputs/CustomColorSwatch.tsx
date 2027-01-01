import type { ReactNode } from "react";
import { useColorSwatchContext, useCustomColor } from "./ColorSwatchContext";
import { ColorSwatchItem } from "./ColorSwatchItem";

export interface CustomColorSwatchProps {
  /** The accessible name, "Other color" for instance. */
  label: string;
  /** Shows the `label` beside the disc, on a line of its own. */
  withLabel?: boolean;
  disabled?: boolean;
}

/**
 * Any other color, the last child of a `ColorSwatchPicker`. Its value is the
 * color itself, in `#rrggbb`, and it is selected whenever the picker's value is
 * a hex color that no swatch has.
 *
 * On web it opens the browser's color picker. Native has none: the swatch shows
 * a color picked elsewhere, and is not rendered otherwise.
 */
export function CustomColorSwatch({
  disabled,
  ...props
}: CustomColorSwatchProps): ReactNode {
  const { disabled: groupDisabled } = useColorSwatchContext();
  const customColor = useCustomColor();
  if (customColor === undefined) return null;
  return (
    <ColorSwatchItem
      {...props}
      selected
      color={customColor}
      disabled={disabled === true || groupDisabled === true}
    />
  );
}
