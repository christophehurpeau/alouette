import { type ReactNode, use, useLayoutEffect } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import type { SVGIconElement } from "../primitives/Icon";
import {
  RegisterSwatchValueContext,
  useColorSwatchContext,
} from "./ColorSwatchContext";
import { ColorSwatchItem } from "./ColorSwatchItem";

interface ColorSwatchBaseProps {
  /** The picker's `value` once this color is selected. */
  value: string;
  /** The name of the color, or of what it stands for: the accessible name. */
  label: string;
  /**
   * Shows the `label` beside the disc, on a line of its own: for a choice the
   * disc does not tell, such as "Automatic" or "Same as the page".
   */
  withLabel?: boolean;
  disabled?: boolean;
}

export interface ColorSwatchAccentProps extends ColorSwatchBaseProps {
  /** An accent of the theme: follows the color mode and a custom palette. */
  accent: AccentOrNeutral;
  color?: undefined;
  preview?: undefined;
  ink?: undefined;
  icon?: undefined;
}

export interface ColorSwatchColorProps extends ColorSwatchBaseProps {
  /**
   * A color the app owns, the same in both modes. Hex only (`#rgb` or
   * `#rrggbb`): the ink of the check is picked from it.
   */
  color: string;
  accent?: undefined;
  preview?: undefined;
  ink?: undefined;
  icon?: undefined;
}

export interface ColorSwatchPreviewProps extends ColorSwatchBaseProps {
  /**
   * What fills the disc, which clips it, when a hex does not tell the color: a
   * translucent one, an outline, a class of the app's theme. Display only.
   */
  preview: ReactNode;
  /**
   * The ink of the check over the `preview`, the same in both modes. Defaults
   * to the ink of the text, which follows the mode: right over a translucent
   * color or an outline, where the page shows through.
   */
  ink?: "dark" | "light";
  accent?: undefined;
  color?: undefined;
  icon?: undefined;
}

export interface ColorSwatchIconProps extends ColorSwatchBaseProps {
  /** In place of a color, for "no color". The check replaces it once selected. */
  icon: SVGIconElement;
  accent?: undefined;
  color?: undefined;
  preview?: undefined;
  ink?: undefined;
}

export type ColorSwatchProps =
  | ColorSwatchAccentProps
  | ColorSwatchColorProps
  | ColorSwatchIconProps
  | ColorSwatchPreviewProps;

/** One color of a `ColorSwatchPicker`. */
export function ColorSwatch({
  value,
  disabled,
  ...props
}: ColorSwatchProps): ReactNode {
  const {
    value: selectedValue,
    onSelect,
    disabled: groupDisabled,
  } = useColorSwatchContext();
  const registerValue = use(RegisterSwatchValueContext);
  // Before the paint, so a `CustomColorSwatch` never shows a color of the set.
  useLayoutEffect(() => registerValue?.(value), [registerValue, value]);

  return (
    <ColorSwatchItem
      {...props}
      selected={selectedValue === value}
      disabled={disabled === true || groupDisabled === true}
      onPress={() => {
        onSelect(value);
      }}
    />
  );
}
