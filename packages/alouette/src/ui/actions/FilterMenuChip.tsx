import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useDensity } from "../../core/DensityContext";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import type { TooltipProps } from "../containers/Tooltip";
import type { SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { MenuCaret } from "../primitives/MenuCaret";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { DisabledReasonTooltip } from "./DisabledReasonTooltip";
import type { MenuTriggerParams } from "./Menu";
import { PressableBox, type PressableBoxProps } from "./PressableBox";

// Two lines in one control height: 16.8 + 19.6px at the 1.4 leading fit the
// 44px comfortable control, and only a tight leading fits the 36px compact one.
const filterMenuChipVariants = tv({
  slots: {
    frame:
      "flex-row items-center gap-xs rounded-full min-h-control-md max-w-[280px] pl-m pr-sm",
    lines: "grow shrink items-start",
    label: "text-xs",
    value: "text-sm",
    icon: "",
    caret: "",
  },
  variants: {
    active: {
      true: { value: "font-body-bold" },
      false: { value: "font-body" },
    },
    disabled: { true: {}, false: {} },
    compact: {
      true: { label: "leading-tight", value: "leading-tight" },
      false: {},
    },
  },
  compoundVariants: [
    {
      disabled: false,
      class: {
        label: "text-on-tonal",
        icon: "text-on-tonal",
        caret: "text-on-tonal",
      },
    },
    { disabled: false, active: true, class: { value: "text-on-tonal" } },
    // The placeholder only shows released, on the neutral ground, where the
    // muted ink is legible.
    { disabled: false, active: false, class: { value: "text-muted" } },
    {
      disabled: true,
      class: {
        label: "text-disabled-sharp",
        icon: "text-disabled-sharp",
        caret: "text-disabled-sharp",
      },
    },
    { disabled: true, active: true, class: { value: "text-disabled-sharp" } },
    { disabled: true, active: false, class: { value: "text-disabled-muted" } },
  ],
});

export interface FilterMenuChipProps extends MenuTriggerParams {
  /**
   * What the filter is on ("Author"), on the first line. A long value is cut
   * first; the label only past the chip's max width, so keep it a word or two.
   */
  label: string;
  /**
   * The value the filter is set to ("alice"), on the second line. Set, the
   * chip is active and takes the accent; unset, it shows `placeholder`.
   */
  value?: string;
  /** The second line while no value is set: "Any", "All authors". */
  placeholder: string;
  /** Before the two lines. */
  icon?: SVGIconElement;
  /** Replaces `icon` while hovered, focused or pressed, and while active. */
  activeIcon?: SVGIconElement;
  /**
   * The accent of the active state; released, the chip is neutral. Defaults to
   * the inherited accent, or `brand` outside an accent scope.
   */
  accent?: AccentOrNeutral;
  disabled?: boolean;
  /**
   * Why the chip is disabled. A non-empty reason disables it, describes it
   * with the reason and, on web, shows the reason on hover.
   */
  disabledReason?: string | null;
  /**
   * The side of the chip the `disabledReason` panel opens on, on web. Default
   * and fallback are `Tooltip`'s `side`.
   */
  tooltipSide?: TooltipProps["side"];
  /** Pins an interaction state. In a Storybook only. */
  forceStyle?: PressableBoxProps["forceStyle"];
  className?: string;
}

/**
 * The trigger of a filter's `Menu`, in a row of filters: its label over the
 * value it is set to, and a caret saying it opens a list. Spread `Menu`'s
 * trigger params onto it; the choice itself is the menu's `MenuItem`s with
 * `checked`.
 */
export function FilterMenuChip({
  label,
  value,
  placeholder,
  icon,
  activeIcon,
  accent,
  disabled = false,
  disabledReason,
  tooltipSide,
  forceStyle,
  className,
  ...triggerParams
}: FilterMenuChipProps): ReactNode {
  const density = useDensity();
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  const active = value !== undefined;
  return (
    <DisabledReasonTooltip
      disabledReason={disabledReason}
      side={tooltipSide}
      render={({ disabled: disabledByReason, ...tooltipProps }) => {
        const isDisabled = disabled || disabledByReason === true;
        const styles = filterMenuChipVariants({
          active,
          disabled: isDisabled,
          compact: density === "compact",
        });
        return (
          <PressableBox
            {...triggerParams}
            {...tooltipProps}
            aria-label={`${label}: ${value ?? placeholder}`}
            variant="tonal"
            accent={active ? resolvedAccent : "neutral"}
            disabled={isDisabled}
            forceStyle={forceStyle}
            className={styles.frame({ className })}
          >
            {icon ? (
              <InteractiveIcon
                icon={icon}
                activeIcon={activeIcon}
                active={active || forceStyle !== undefined}
                disabled={isDisabled}
                className={styles.icon()}
                size={20}
              />
            ) : null}
            <View className={styles.lines()}>
              <Text numberOfLines={1} className={styles.label()}>
                {label}
              </Text>
              <Text numberOfLines={1} className={styles.value()}>
                {value ?? placeholder}
              </Text>
            </View>
            <MenuCaret
              open={triggerParams["aria-expanded"]}
              size={16}
              className={styles.caret()}
            />
          </PressableBox>
        );
      }}
    />
  );
}
