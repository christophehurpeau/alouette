import { type ReactNode, useMemo } from "react";
import { generateTheme } from "../../theme-generator/generateTheme";
import type { PaletteScopeProps } from "./PaletteScope";

/**
 * The theme blocks of the generated palette, limited to the elements inside the
 * scope and out of any layer, so they win over the palette of the page. A theme
 * has to be applied inside: the variables are declared on its own element.
 */
export function PaletteScope({
  brandHue,
  children,
}: PaletteScopeProps): ReactNode {
  const scope = `palette-brand-${brandHue}`;
  const css = useMemo(
    () =>
      [
        ...generateTheme({
          brand: { type: "accent", hue: brandHue },
        }).css.matchAll(/\.(?:light|dark)(?:_[a-z-]+)? \{[^}]*\}/g),
      ]
        .map(([block]) => `.${scope} ${block}`)
        .join("\n"),
    [brandHue, scope],
  );
  return (
    <div className={scope} style={{ display: "contents" }}>
      <style>{css}</style>
      {children}
    </div>
  );
}
