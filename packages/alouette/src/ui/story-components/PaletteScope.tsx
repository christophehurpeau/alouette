import { type ReactNode, useMemo } from "react";
import { NativeThemeVariablesContext } from "../../core/NativeThemeVariablesContext";
import { generateTheme } from "../../theme-generator/generateTheme";

export interface PaletteScopeProps {
  /** The hue of `brand`, every other param being the default one. */
  brandHue: number;
  children: ReactNode;
}

/** Draws its children with the palette an app would generate for this brand. */
export function PaletteScope({
  brandHue,
  children,
}: PaletteScopeProps): ReactNode {
  const { themeVariables } = useMemo(
    () => generateTheme({ brand: { type: "accent", hue: brandHue } }),
    [brandHue],
  );
  return (
    <NativeThemeVariablesContext value={themeVariables}>
      {children}
    </NativeThemeVariablesContext>
  );
}
