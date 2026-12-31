import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { Box, InteractiveBox } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { useIsInTagGroup } from "./TagGroupContext";

// frame: as high as a control, around a shorter chip, so the remove button
// keeps a full tap target without making the chip taller.
// remove: that target, over the end of the chip. It draws nothing itself: its
// `group` drives the visible disc.
// chip: its end padding is the room of the disc (4px + 24px + 4px).
const tagVariants = tv({
  slots: {
    frame:
      "relative flex-row items-center self-start max-w-full min-h-control-md",
    chip: "shrink flex-row items-center gap-xxs min-h-control-chip rounded-full border pr-[32px]",
    icon: "",
    label: "shrink min-w-0 text-sm",
    remove:
      "group absolute inset-y-0 right-0 w-control-md items-end justify-center pr-xxs",
    disc: "flex-center size-[24px] rounded-full transition-colors duration-fast ease-standard",
    glyph: "",
  },
  variants: {
    withIcon: {
      true: { chip: "pl-xs" },
      false: { chip: "pl-sm" },
    },
    disabled: {
      true: {
        chip: "bg-interactive-tonal-disabled border-interactive-outlined-disabled",
        icon: "text-disabled-sharp",
        label: "text-disabled-sharp",
        glyph: "text-disabled-sharp",
      },
      false: {
        chip: "bg-surface border-border-muted",
        icon: "text-accent",
        label: "text-sharp",
      },
    },
    forceStyle: { hover: {}, focus: {}, press: {} },
  },
  compoundVariants: [
    {
      disabled: false,
      forceStyle: undefined,
      class: {
        disc: "bg-interactive-soft-pressable group-hover:bg-interactive-soft-hover group-active:bg-interactive-soft-active group-focus-visible:focus-ring-inset",
        glyph:
          "text-sharp transition-colors duration-fast group-hover:text-accent group-focus-visible:text-accent group-active:text-accent",
      },
    },
    {
      disabled: false,
      forceStyle: "hover",
      class: { disc: "bg-interactive-soft-hover", glyph: "text-accent" },
    },
    {
      disabled: false,
      forceStyle: "focus",
      class: {
        disc: "bg-interactive-soft-pressable focus-ring-inset",
        glyph: "text-accent",
      },
    },
    {
      disabled: false,
      forceStyle: "press",
      class: { disc: "bg-interactive-soft-active", glyph: "text-accent" },
    },
  ],
});

export interface TagProps {
  /** The value itself, on one line: a longer one is cut. */
  label: string;
  /** Takes the value off. A label that cannot be removed is a `Badge`. */
  onRemove: () => void;
  icon?: SVGIconElement;
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  accent?: AccentOrNeutral;
  disabled?: boolean;
  /** aria-label of the remove button, given the tag's `label`. */
  removeLabel?: (label: string) => string;
  /** Pins the remove button in a state, for a story. */
  forceStyle?: "focus" | "hover" | "press";
  /** Layout of the tag: `max-w-[200px]` cuts its label sooner. */
  className?: string;
}

/**
 * A value the user attached and can take off: a recipient, a keyword, an
 * applied filter. Several go in a `TagGroup`.
 */
export function Tag({
  label,
  onRemove,
  icon,
  accent: accentProp,
  disabled = false,
  removeLabel = (tagLabel) => `Remove ${tagLabel}`,
  forceStyle,
  className,
}: TagProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const isInTagGroup = useIsInTagGroup();
  const styles = tagVariants({
    withIcon: icon !== undefined,
    disabled,
    forceStyle,
  });
  return (
    <Box
      accent={accent}
      role={isInTagGroup ? "listitem" : undefined}
      className={styles.frame({ className })}
    >
      <View className={styles.chip()}>
        {icon ? <Icon icon={icon} size={16} className={styles.icon()} /> : null}
        <Text numberOfLines={1} className={styles.label()}>
          {label}
        </Text>
      </View>
      <InteractiveBox
        role="button"
        aria-label={removeLabel(label)}
        disabled={disabled}
        // The disc draws the ring, around what is visible.
        withFocusVisibleOutline={false}
        className={styles.remove()}
        onPress={() => {
          onRemove();
        }}
      >
        <View className={styles.disc()}>
          <Icon icon={<XRegularIcon />} size={14} className={styles.glyph()} />
        </View>
      </InteractiveBox>
    </Box>
  );
}
