import type { ComponentRef, ReactNode, Ref } from "react";
import type { View as RNView } from "react-native";
import type { VariantProps } from "tailwind-variants";
import { controlHeightsPx } from "../../controlSizes";
import { useDensity } from "../../core/DensityContext";
import { tv } from "../../core/tv";
import type { TooltipProps } from "../containers/Tooltip";
import { mergeTooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import type { SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { View } from "../primitives/View";
import {
  type ButtonState,
  ButtonStateOverlay,
  useButtonStateOverlay,
} from "./ButtonStateOverlay";
import { DisabledReasonTooltip } from "./DisabledReasonTooltip";
import { PressableBox, type PressableBoxProps } from "./PressableBox";
import { type ActionHandle, resolveActionProps } from "./useAction";
import { useButtonStatePending } from "./useButtonStatePending";

const iconButtonVariants = tv({
  slots: {
    frame: "relative shrink-0 flex-center rounded-full",
    glyph: "transition-opacity duration-fade",
    icon: "",
  },
  variants: {
    variant: {
      tonal: {},
      filled: {},
      soft: {},
    },
    disabled: {
      true: {},
      false: {},
    },
    forced: {
      true: {},
      false: {},
    },
    // The state's spinner or icon takes the glyph's place.
    covered: {
      true: { glyph: "opacity-0" },
      false: { glyph: "opacity-100" },
    },
  },
  compoundVariants: [
    {
      variant: "tonal",
      disabled: false,
      class: { icon: "text-on-tonal" },
    },
    {
      variant: "filled",
      disabled: false,
      class: { icon: "text-on-accent" },
    },
    // No ground to carry the accent at rest, so the glyph takes it once the
    // soft fill arrives. Native resolves only the first `text-*` class.
    {
      variant: "soft",
      disabled: false,
      forced: false,
      class: {
        icon: "text-sharp transition-colors duration-fast group-hover:text-accent group-focus-visible:text-accent group-active:text-accent",
      },
    },
    {
      variant: "soft",
      disabled: false,
      forced: true,
      class: { icon: "text-accent" },
    },
    {
      variant: ["tonal", "filled"],
      disabled: true,
      class: { icon: "text-disabled-sharp" },
    },
    {
      variant: "soft",
      disabled: true,
      class: { icon: "text-disabled-muted" },
    },
  ],
  defaultVariants: { variant: "tonal" },
});

export interface IconButtonProps extends Omit<
  PressableBoxProps,
  "children" | "variant"
> {
  /**
   * `tonal` (the default) is raised, `filled` is the accent's own fill. `soft`
   * has no ground at rest, for a button inside a component's own frame: its
   * glyph takes the accent on hover, focus and press.
   */
  variant?: VariantProps<typeof iconButtonVariants>["variant"];
  /**
   * Forwarded to the underlying `PressableBox`, so the button can anchor a
   * `Popover` or a `Menu`. React 19 carries it in with the other props.
   */
  ref?: Ref<ComponentRef<typeof RNView>>;
  /** The glyph, sized by the button and tinted by its `variant`. */
  icon: SVGIconElement;
  /** Replaces `icon` while the button is hovered, focused or pressed. */
  activeIcon?: SVGIconElement;
  /**
   * Preset size, the height of a `Button` of that size in the current density,
   * or any number for a custom diameter (px).
   */
  size?: number | "md" | "sm";
  /** When "fill", the icon takes 80% of the button; default uses 55%. */
  iconSize?: "fill";
  /** Accessible name of the button, which has no visible text. */
  "aria-label": string;
  /** As on `Button`: the spinner, then the outcome, take the glyph's place. */
  state?: ButtonState;
  /**
   * The order of magnitude, in ms, the `loading` state is expected to last
   * on a fast network (`100`, `1_000`, `10_000`, `60_000`…; the lowest in
   * doubt), which paces the spinner's fill. Pass it whenever `state` can be
   * `"loading"`. Defaults to 100.
   */
  expectedDurationMs?: number;
  /**
   * A promise run on each press (`useAction`, `Action`), in place of
   * `onPress`, `state` and `expectedDurationMs`.
   */
  action?: ActionHandle;
  /**
   * Why the button is disabled. A non-empty reason disables it, describes it
   * with the reason and, on web, shows the reason on hover.
   */
  disabledReason?: string | null;
  /**
   * The side of the button its tooltip opens on, on web (the `disabledReason`
   * panel, and `TooltipIconButton`'s label): `left` or `right` beside a button
   * in a vertical strip pinned to an edge of the screen. Default and fallback
   * are `Tooltip`'s `side`.
   */
  tooltipSide?: TooltipProps["side"];
}

export function IconButtonPressable({
  icon,
  activeIcon,
  disabled,
  size = "md",
  iconSize,
  variant,
  className,
  forceStyle,
  action,
  onPress: onPressProp,
  state: stateProp,
  expectedDurationMs: expectedDurationMsProp,
  ...pressableProps
}: Omit<IconButtonProps, "disabledReason" | "tooltipSide">): ReactNode {
  const { onPress, state, expectedDurationMs } = resolveActionProps({
    action,
    onPress: onPressProp,
    state: stateProp,
    expectedDurationMs: expectedDurationMsProp,
  });
  const density = useDensity();
  const overlay = useButtonStateOverlay(state);
  const diameter =
    typeof size === "number" ? size : controlHeightsPx[density][size];
  const glyphSize = diameter * (iconSize === "fill" ? 0.8 : 0.55);
  const isPending = useButtonStatePending(state);
  const isSettled = state === "success";
  const styles = iconButtonVariants({
    variant,
    disabled: disabled === true || isPending || isSettled,
    forced: forceStyle !== undefined,
    covered: overlay.visible,
  });

  return (
    <PressableBox
      variant={variant}
      disabled={disabled === true}
      pending={isPending}
      settled={isSettled}
      aria-busy={state === "loading"}
      forceStyle={forceStyle}
      className={styles.frame({ className })}
      style={{ width: diameter, height: diameter }}
      onPress={onPress}
      {...pressableProps}
    >
      <ButtonStateOverlay
        state={state}
        overlay={overlay}
        expectedDurationMs={expectedDurationMs}
        spinnerSize={diameter >= controlHeightsPx[density].md ? "sm" : "xs"}
        terminalIconSize={glyphSize}
        onFilledGround={variant === "filled"}
      />
      <View className={styles.glyph()}>
        <InteractiveIcon
          icon={icon}
          activeIcon={activeIcon}
          // A pinned state in a story has to swap the glyph too, the CSS
          // hover/focus/press the swap listens on never firing there.
          active={forceStyle !== undefined}
          disabled={disabled === true || isPending || isSettled}
          size={glyphSize}
          className={styles.icon()}
        />
      </View>
    </PressableBox>
  );
}

export function IconButton({
  disabledReason,
  tooltipSide,
  ...iconButtonProps
}: IconButtonProps): ReactNode {
  return (
    <DisabledReasonTooltip
      disabledReason={disabledReason}
      side={tooltipSide}
      render={(triggerProps) => (
        <IconButtonPressable
          {...mergeTooltipTriggerProps(iconButtonProps, triggerProps)}
        />
      )}
    />
  );
}
