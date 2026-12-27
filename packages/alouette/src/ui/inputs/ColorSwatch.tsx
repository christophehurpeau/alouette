import { CheckFatFillIcon } from "alouette-icons/phosphor-icons/CheckFat";
import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { InteractiveBox } from "../containers/Box";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { useColorSwatchContext } from "./ColorSwatchContext";
import { getSwatchInk } from "./swatchInk";

// The frame is inset by the focus ring (2px offset + 2px width), which stays in
// the swatch's own target where no neighbor cuts it. The frame holds the
// selection ring at its edge, and the disc 2px inside that ring.
const colorSwatchVariants = tv({
  slots: {
    target: "group size-control-md p-xxs",
    frame: "h-full w-full rounded-full p-xxs group-focus-visible:focus-ring",
    ring: "absolute inset-0 rounded-full border-2 transition-[opacity,border-color] duration-fast ease-standard",
    disc: "flex-1",
    // Half a pixel inside the edge, so its antialiasing never shows around it.
    fill: "absolute inset-[0.5px] rounded-full items-center justify-center",
    // Over the fill, in the group's own theme: what keeps a white swatch on a
    // white page, or a black one on a dark page, a visible disc.
    edge: "absolute inset-0 rounded-full border border-border-sharp",
    check: "transition-transform duration-fast ease-standard",
    glyph: "",
  },
  variants: {
    selected: {
      true: { ring: "border-accent opacity-100", check: "scale-100" },
      false: {
        ring: "border-interactive-outlined-hover opacity-0",
        check: "scale-0",
      },
    },
    // The edge is not faded: a dark fill at half opacity is lost on a dark page.
    disabled: { true: { fill: "opacity-50" }, false: {} },
    ink: {
      // An accent brings its own fill and the ink that goes with it.
      accent: {
        fill: "bg-interactive-filled-pressable",
        glyph: "text-on-accent",
      },
      light: { glyph: "text-on-accent" },
      dark: { glyph: "text-sharp" },
    },
  },
  compoundVariants: [
    {
      selected: false,
      disabled: false,
      class: {
        ring: "group-hover:opacity-100 group-active:opacity-100 group-active:border-interactive-outlined-active",
      },
    },
  ],
});

interface ColorSwatchBaseProps {
  value: string;
  /** The name of the color, or of what it stands for: the accessible name. */
  label: string;
  disabled?: boolean;
}

export interface ColorSwatchAccentProps extends ColorSwatchBaseProps {
  /** An accent of the theme: follows the color mode and a custom palette. */
  accent: AccentOrNeutral;
  color?: undefined;
}

export interface ColorSwatchColorProps extends ColorSwatchBaseProps {
  /**
   * A color the app owns, the same in both modes. Hex only (`#rgb` or
   * `#rrggbb`): the ink of the check is picked from it.
   */
  color: string;
  accent?: undefined;
}

export type ColorSwatchProps = ColorSwatchAccentProps | ColorSwatchColorProps;

interface ColorSwatchFillProps extends Pick<
  ColorSwatchProps,
  "accent" | "color"
> {
  className: string;
  children: ReactNode;
}

/**
 * The scope an ink resolves in: the accent's own, or the light theme for a
 * `color`, whose two inks must not flip with the mode since the fill does not.
 */
function ColorSwatchFill({
  accent,
  color,
  className,
  children,
}: ColorSwatchFillProps): ReactNode {
  if (color === undefined) {
    return (
      <AccentScope accent={accent}>
        <View className={className}>{children}</View>
      </AccentScope>
    );
  }
  return (
    <AccentScope mode="light" accent="neutral">
      <View className={className} style={{ backgroundColor: color }}>
        {children}
      </View>
    </AccentScope>
  );
}

/** One color of a `ColorSwatchPicker`. */
export function ColorSwatch({
  value,
  label,
  accent,
  color,
  disabled,
}: ColorSwatchProps): ReactNode {
  const {
    value: selectedValue,
    onSelect,
    disabled: groupDisabled,
  } = useColorSwatchContext();
  const selected = selectedValue === value;
  const isDisabled = disabled === true || groupDisabled === true;
  const styles = colorSwatchVariants({
    selected,
    disabled: isDisabled,
    ink: color === undefined ? "accent" : getSwatchInk(color),
  });

  return (
    <InteractiveBox
      withFocusVisibleOutline={false}
      role="radio"
      aria-checked={selected}
      aria-disabled={isDisabled}
      aria-label={label}
      disabled={isDisabled}
      className={styles.target()}
      onPress={() => {
        onSelect(value);
      }}
    >
      <View className={styles.frame()}>
        <View className={styles.ring()} />
        <View className={styles.disc()}>
          <ColorSwatchFill
            accent={accent}
            color={color}
            className={styles.fill()}
          >
            <View className={styles.check()}>
              <Icon
                icon={<CheckFatFillIcon />}
                size={14}
                className={styles.glyph()}
              />
            </View>
          </ColorSwatchFill>
          <View className={styles.edge()} />
        </View>
      </View>
    </InteractiveBox>
  );
}
