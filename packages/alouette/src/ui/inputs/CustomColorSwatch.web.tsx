import { PaletteRegularIcon } from "alouette-icons/phosphor-icons/Palette";
import { type ReactNode, useRef } from "react";
import { View } from "../primitives/View";
import { useColorSwatchContext, useCustomColor } from "./ColorSwatchContext";
import { ColorSwatchItem } from "./ColorSwatchItem";
import type { CustomColorSwatchProps } from "./CustomColorSwatch";
import { expandHex } from "./swatchInk";

// Where the browser's picker opens without a custom color. It reports nothing
// when closed on the color it opened on, so not its own default, black, which
// could then not be picked.
const initialColor = "#808080";

export function CustomColorSwatch({
  withLabel,
  disabled,
  ...props
}: CustomColorSwatchProps): ReactNode {
  const { onSelect, disabled: groupDisabled } = useColorSwatchContext();
  const customColor = useCustomColor();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <View className={withLabel ? "w-full" : "w-auto"}>
      {/* Transparent rather than `hidden`: the browser opens its picker beside
          the input. The radio is what the keyboard and a screen reader reach. */}
      <input
        ref={inputRef}
        aria-hidden
        type="color"
        tabIndex={-1}
        value={
          customColor === undefined ? initialColor : expandHex(customColor)
        }
        className="pointer-events-none absolute left-0 top-0 size-control-md opacity-0"
        onChange={({ currentTarget }) => {
          onSelect(currentTarget.value);
        }}
      />
      <ColorSwatchItem
        {...props}
        opensOnPress
        withLabel={withLabel}
        selected={customColor !== undefined}
        color={customColor}
        icon={customColor === undefined ? <PaletteRegularIcon /> : undefined}
        disabled={disabled === true || groupDisabled === true}
        onPress={() => {
          inputRef.current?.click();
        }}
      />
    </View>
  );
}
