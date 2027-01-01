import { CheckFatFillIcon } from "alouette-icons/phosphor-icons/CheckFat";
import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useDensity } from "../../core/DensityContext";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { InteractiveBox } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { type SwatchInk, getSwatchInk } from "./swatchInk";

// The frame is inset by the focus ring (2px offset + 2px width), which stays in
// the swatch's own target where no neighbor cuts it. The frame holds the
// selection ring at its edge, and the disc 2px inside that ring.
const colorSwatchVariants = tv({
  slots: {
    // A labeled swatch has a line of its own: it is wider than a disc, and
    // would push the discs after it off the columns of the lines below.
    line: "w-full flex-row",
    target: "group",
    frameBox: "size-control-md p-xxs",
    frame: "h-full w-full rounded-full p-xxs",
    ring: "absolute inset-0 rounded-full border-2 transition-[opacity,border-color] duration-fast ease-standard",
    disc: "flex-1",
    // Half a pixel inside the edge, so its antialiasing never shows around it.
    fill: "absolute inset-[0.5px] rounded-full items-center justify-center",
    preview: "absolute inset-0 rounded-full overflow-hidden",
    // Over the fill, in the group's own theme: what keeps a white swatch on a
    // white page, or a black one on a dark page, a visible disc.
    edge: "absolute inset-0 rounded-full border border-border-sharp",
    icon: "absolute inset-0 items-center justify-center transition-transform duration-fast ease-standard",
    check: "transition-transform duration-fast ease-standard",
    glyph: "",
    label: "shrink py-control-inset text-base",
  },
  variants: {
    selected: {
      true: {
        ring: "border-accent opacity-100",
        icon: "scale-0",
        check: "scale-100",
      },
      false: {
        ring: "border-interactive-outlined-hover opacity-0",
        icon: "scale-100",
        check: "scale-0",
      },
    },
    // The edge is not faded: a dark fill at half opacity is lost on a dark page.
    disabled: {
      true: { fill: "opacity-50", label: "text-disabled-sharp" },
      false: { label: "text-sharp" },
    },
    withLabel: {
      // The material of a `Radio` row, whose ring is on the row and whose
      // label never moves.
      true: {
        target:
          "min-h-control-md shrink flex-row items-center gap-xxs rounded-full pr-m",
      },
      false: {
        target: "size-control-md p-xxs",
        frame: "group-focus-visible:focus-ring",
      },
    },
    ink: {
      // An accent brings its own fill and the ink that goes with it.
      accent: {
        fill: "bg-interactive-filled-pressable",
        glyph: "text-on-accent",
      },
      light: { glyph: "text-on-accent" },
      dark: { glyph: "text-sharp" },
      // The ink of a text, in the theme around the picker.
      ambient: { glyph: "text-sharp" },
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
    {
      withLabel: true,
      disabled: false,
      class: {
        target:
          "bg-interactive-soft-pressable hover:bg-interactive-soft-hover active:bg-interactive-soft-active",
        frame: "group-active:translate-y-px",
      },
    },
  ],
});

/** What the disc shows: one of `accent`, `color`, `preview` and `icon`. */
export interface ColorSwatchFillProps {
  accent?: AccentOrNeutral;
  color?: string;
  preview?: ReactNode;
  ink?: SwatchInk;
  icon?: SVGIconElement;
}

function resolveInk({
  accent,
  color,
  ink,
}: ColorSwatchFillProps): SwatchInk | "accent" | "ambient" {
  if (accent !== undefined) return "accent";
  if (color !== undefined) return getSwatchInk(color);
  return ink ?? "ambient";
}

interface ColorSwatchFillViewProps extends ColorSwatchFillProps {
  styles: ReturnType<typeof colorSwatchVariants>;
}

/**
 * The check is drawn in the scope its ink resolves in: the accent's own, or the
 * light theme for a `dark` or `light` one, which must not flip with the mode.
 */
function ColorSwatchFill({
  accent,
  color,
  preview,
  ink,
  icon,
  styles,
}: ColorSwatchFillViewProps): ReactNode {
  const density = useDensity();
  const check = (
    <View className={styles.check()}>
      <Icon icon={<CheckFatFillIcon />} size={14} className={styles.glyph()} />
    </View>
  );
  if (accent !== undefined) {
    return (
      <AccentScope accent={accent}>
        <View className={styles.fill()}>{check}</View>
      </AccentScope>
    );
  }
  if (color !== undefined) {
    return (
      <AccentScope mode="light" accent="neutral">
        <View className={styles.fill()} style={{ backgroundColor: color }}>
          {check}
        </View>
      </AccentScope>
    );
  }
  return (
    <View className={styles.fill()}>
      {icon ? (
        <View className={styles.icon()}>
          <Icon
            icon={icon}
            size={density === "compact" ? 12 : 16}
            className="text-sharp"
          />
        </View>
      ) : (
        <View className={styles.preview()}>{preview}</View>
      )}
      <AccentScope
        mode="light"
        accent={ink === undefined ? undefined : "neutral"}
      >
        {check}
      </AccentScope>
    </View>
  );
}

export interface ColorSwatchItemProps extends ColorSwatchFillProps {
  label: string;
  withLabel?: boolean;
  selected: boolean;
  disabled: boolean;
  /** The press opens something: the arrow keys focus the swatch only. */
  opensOnPress?: boolean;
  onPress?: () => void;
}

/** The radio that `ColorSwatch` and `CustomColorSwatch` both are. */
export function ColorSwatchItem({
  label,
  withLabel = false,
  selected,
  disabled,
  opensOnPress,
  onPress,
  ...fill
}: ColorSwatchItemProps): ReactNode {
  const styles = colorSwatchVariants({
    selected,
    disabled,
    withLabel,
    ink: resolveInk(fill),
  });
  // Untyped by react-native; react-native-web writes it as a `data-` attribute.
  const dataSetProps = opensOnPress
    ? { dataSet: { opensOnPress: "true" } }
    : undefined;

  const frame = (
    <View className={styles.frame()}>
      <View className={styles.ring()} />
      <View className={styles.disc()}>
        <ColorSwatchFill {...fill} styles={styles} />
        <View className={styles.edge()} />
      </View>
    </View>
  );
  const target = (
    <InteractiveBox
      withFocusVisibleOutline={withLabel ? "inset" : false}
      withPressEffect={!withLabel}
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      aria-label={label}
      {...dataSetProps}
      disabled={disabled}
      className={styles.target()}
      onPress={onPress}
    >
      {withLabel ? (
        <>
          <View className={styles.frameBox()}>{frame}</View>
          <Text className={styles.label()}>{label}</Text>
        </>
      ) : (
        frame
      )}
    </InteractiveBox>
  );
  return withLabel ? <View className={styles.line()}>{target}</View> : target;
}
