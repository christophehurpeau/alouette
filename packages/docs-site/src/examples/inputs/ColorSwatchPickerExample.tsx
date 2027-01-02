import { ColorSwatch, ColorSwatchPicker, CustomColorSwatch } from "alouette";
import type { ReactNode } from "react";

export function ColorSwatchPickerExample(): ReactNode {
  return (
    <ColorSwatchPicker aria-label="Label color" defaultValue="info">
      <ColorSwatch value="info" accent="info" label="Blue" />
      <ColorSwatch value="success" accent="success" label="Green" />
      <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
      <CustomColorSwatch label="Other color" />
    </ColorSwatchPicker>
  );
}
