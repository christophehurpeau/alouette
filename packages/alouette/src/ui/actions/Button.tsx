import type { ComponentRef, ReactNode, Ref } from "react";
import type { View as RNView } from "react-native";
import type { VariantProps } from "tailwind-variants";
import type { Density, controlHeightsPx } from "../../controlSizes";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useDensity } from "../../core/DensityContext";
import { useButtonDefaultAccent } from "../../core/NeutralButtonsContext";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { ExternalLink } from "../../expo/ExternalLink";
import {
  type ExternalOpenLinkBehavior,
  defaultExternalOpenLinkBehavior,
} from "../../expo/ExternalLink.shared";
import type { TooltipProps } from "../containers/Tooltip";
import { mergeTooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import type { CircularProgressSize } from "../feedback/CircularProgress";
import { CountText } from "../primitives/CountText";
import type { SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import {
  type ButtonState,
  ButtonStateOverlay,
  useButtonStateOverlay,
} from "./ButtonStateOverlay";
import {
  DisabledReasonTooltip,
  hasDisabledReason,
} from "./DisabledReasonTooltip";
import { PressableBox, type PressableBoxProps } from "./PressableBox";
import { type ActionHandle, resolveActionProps } from "./useAction";
import { useButtonStatePending } from "./useButtonStatePending";

export type { ButtonState } from "./ButtonStateOverlay";

/** `lg` is the prominent call to action of a landing page or a hero. */
export type ButtonSize = keyof (typeof controlHeightsPx)["comfortable"];

interface ButtonSizeMetrics {
  iconSize: number;
  terminalIconSize: number;
  spinnerSize: CircularProgressSize;
}

// The leading icon matches the label, whose size the density keeps; the
// terminal icon and the spinner overlay the whole button, so they follow its
// height.
const buttonSizeMetrics: Record<
  Density,
  Record<ButtonSize, ButtonSizeMetrics>
> = {
  comfortable: {
    sm: { iconSize: 16, terminalIconSize: 24, spinnerSize: "xs" },
    md: { iconSize: 20, terminalIconSize: 32, spinnerSize: "sm" },
    lg: { iconSize: 24, terminalIconSize: 36, spinnerSize: "sm" },
  },
  compact: {
    sm: { iconSize: 16, terminalIconSize: 20, spinnerSize: "xs" },
    md: { iconSize: 20, terminalIconSize: 28, spinnerSize: "sm" },
    lg: { iconSize: 24, terminalIconSize: 32, spinnerSize: "sm" },
  },
};

const buttonVariants = tv({
  slots: {
    frame: "flex-row flex-center relative",
    text: "font-body-bold shrink transition-opacity duration-fade",
    glyph: "shrink-0 transition-opacity duration-fade",
    icon: "",
  },
  variants: {
    size: {
      sm: {
        frame: "rounded-full px-sm min-h-control-sm",
        text: "text-sm py-xxs",
      },
      md: {
        frame: "rounded-full px-m gap-xs min-h-control-md",
        text: "text-base py-control-inset",
      },
      lg: {
        frame: "rounded-full px-l gap-sm min-h-control-lg",
        text: "text-lg py-control-inset",
      },
    },
    variant: {
      tonal: {},
      filled: {},
      outlined: {},
      soft: {},
    },
    disabled: { true: {}, false: {} },
    // The lines of a label that wraps start at the box. A browser rounds the
    // half-leading, which lifts the label 1px above the center: lost beside an
    // icon, it shows beside the straight edges of a box.
    withIndicator: {
      true: { text: "text-left web:translate-y-px" },
      false: { text: "text-center" },
    },
    // The state's spinner or icon takes the label's place, as IconButton's
    // takes its glyph's. The glyph's opacity sits on a View: Icon drops its
    // className on native.
    covered: {
      true: { text: "opacity-0", glyph: "opacity-0" },
      false: { text: "opacity-100", glyph: "opacity-100" },
    },
  },
  compoundVariants: [
    // The box is larger than an `sm` glyph, and crowds the label at its gap.
    { size: "sm", withIndicator: false, class: { frame: "gap-xxs" } },
    { size: "sm", withIndicator: true, class: { frame: "gap-xs" } },
    {
      variant: "tonal",
      disabled: false,
      class: {
        text: "text-on-tonal",
        icon: "text-on-tonal",
      },
    },
    {
      variant: "filled",
      disabled: false,
      class: {
        text: "text-on-accent",
        icon: "text-on-accent",
      },
    },
    {
      variant: "outlined",
      disabled: false,
      class: {
        text: "text-sharp",
        icon: "text-sharp",
      },
    },
    {
      variant: "soft",
      disabled: false,
      class: {
        text: "text-accent underline",
        icon: "text-accent",
      },
    },
    {
      variant: "tonal",
      disabled: true,
      class: { icon: "text-disabled-sharp", text: "text-disabled-sharp" },
    },
    {
      variant: "filled",
      disabled: true,
      class: { icon: "text-disabled-sharp", text: "text-disabled-sharp" },
    },
    {
      variant: "outlined",
      disabled: true,
      class: { icon: "text-disabled-muted", text: "text-disabled-muted" },
    },
    {
      variant: "outlined",
      disabled: true,
      withIndicator: true,
      // The state has to be read while disabled, and muted ink hides it in dark.
      class: { text: "text-disabled-sharp" },
    },
    {
      variant: "soft",
      disabled: true,
      class: { icon: "text-disabled-muted", text: "text-disabled-muted" },
    },
  ],
  defaultVariants: { size: "md", variant: "tonal", withIndicator: false },
});

interface ButtonSizeProps {
  /** `lg` is for the prominent call to action of a landing page or a hero. */
  size?: ButtonSize;
}

export interface ButtonProps
  extends Omit<PressableBoxProps, "children" | "variant">, ButtonSizeProps {
  /**
   * `tonal` (the default) is raised. `filled` is the accent's own fill, for the
   * one action that must dominate. `soft` is a text button, for the secondary
   * action beside a primary one. `outlined` is only for a design that asks for
   * a frame.
   */
  variant?: VariantProps<typeof buttonVariants>["variant"];
  /** Before the label, in its color. */
  icon?: SVGIconElement;
  /** Replaces `icon` while the button is hovered, focused or pressed. */
  activeIcon?: SVGIconElement;
  /**
   * Defaults to `neutral` in the `actions` of a `Message`, else to the
   * inherited accent, or `brand` outside an accent scope.
   */
  accent?: AccentOrNeutral;
  /** The label: inline content only, it renders in a `Text`. */
  text: ReactNode;
  /**
   * `loading` covers the label with a spinner and ignores presses, `success`
   * and `failed` with their icon, until the state changes. For a promise,
   * `action` or an `ActionButton` drives it.
   */
  state?: ButtonState;
  /**
   * The order of magnitude, in ms, the `loading` state is expected to last
   * on a fast network (`100`, `1_000`, `10_000`, `60_000`…; the lowest in
   * doubt), which paces the spinner's fill. Pass it whenever `state` can be
   * `"loading"`; `ActionButton` requires it. Defaults to 100.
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
   * The side of the button the `disabledReason` panel opens on, on web: `left`
   * or `right` beside a button in a vertical strip pinned to an edge of the
   * screen. Default and fallback are `Tooltip`'s `side`.
   */
  tooltipSide?: TooltipProps["side"];
  /**
   * Forwarded to the underlying `PressableBox`, so the button can anchor a
   * `Popover` or a `Menu`. React 19 carries it in with the other props.
   */
  ref?: Ref<ComponentRef<typeof RNView>>;
}

interface IsButtonDisabledParams {
  disabled?: boolean | null;
  disabledReason?: string | null;
}

function isButtonDisabled({
  disabled,
  disabledReason,
}: IsButtonDisabledParams): boolean {
  return disabled === true || hasDisabledReason(disabledReason);
}

interface LinkButtonHrefParams extends IsButtonDisabledParams {
  href: string;
  state?: ButtonState;
}

// A Pressable that ignores the press never sees the one that would cancel the
// navigation, so the href has to go with it.
function useLinkButtonHref({
  href,
  state,
  ...disabledParams
}: LinkButtonHrefParams): string | undefined {
  const isPending = useButtonStatePending(state);
  return isButtonDisabled(disabledParams) || isPending ? undefined : href;
}

/**
 * Internal: `Button` without its tooltip and action, plus what `ToggleButton`
 * and `CheckboxButton` add on the same frame. Not exported from the package.
 */
export interface ButtonPressableProps extends Omit<
  ButtonProps,
  "action" | "disabledReason" | "tooltipSide"
> {
  /** Shows `activeIcon` at rest too: a pressed toggle. */
  iconActive?: boolean;
  /** Before the label, in place of an `icon`: the box of a `CheckboxButton`. */
  indicator?: ReactNode;
  /** A number after the label, in tabular figures (a reaction's count). */
  count?: number;
}

export function ButtonPressable({
  icon,
  activeIcon,
  iconActive = false,
  indicator,
  count,
  text,
  disabled,
  state,
  expectedDurationMs,
  accent: accentProp,
  variant,
  size = "md",
  className,
  forceStyle,
  ...pressableProps
}: ButtonPressableProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const density = useDensity();
  const overlay = useButtonStateOverlay(state);

  const isDisabled = isButtonDisabled({ disabled });
  const isPending = useButtonStatePending(state);
  const isSettled = state === "success";
  const { iconSize, terminalIconSize, spinnerSize } =
    buttonSizeMetrics[density][size];
  const styles = buttonVariants({
    size,
    variant,
    disabled: isDisabled || isPending || isSettled,
    covered: overlay.visible,
    withIndicator: indicator !== undefined,
  });

  return (
    <PressableBox
      accent={accent}
      variant={variant}
      disabled={isDisabled}
      pending={isPending}
      settled={isSettled}
      aria-busy={state === "loading"}
      forceStyle={forceStyle}
      className={styles.frame({ className })}
      {...pressableProps}
    >
      <ButtonStateOverlay
        state={state}
        overlay={overlay}
        expectedDurationMs={expectedDurationMs}
        accent={accent}
        spinnerSize={spinnerSize}
        terminalIconSize={terminalIconSize}
        onFilledGround={variant === "filled"}
      />
      {indicator}
      {icon ? (
        <View className={styles.glyph()}>
          <InteractiveIcon
            icon={icon}
            activeIcon={activeIcon}
            // A pinned state in a story has to swap the glyph too, the CSS
            // hover/focus/press the swap listens on never firing there.
            active={iconActive || forceStyle !== undefined}
            disabled={isDisabled || isPending || isSettled}
            className={styles.icon()}
            size={iconSize}
          />
        </View>
      ) : null}
      <Text aria-disabled={isDisabled} className={styles.text()}>
        {text}
      </Text>
      {count === undefined ? null : (
        <CountText
          count={count}
          aria-disabled={isDisabled}
          className={styles.text({ className: "font-body" })}
        />
      )}
    </PressableBox>
  );
}

export function Button({
  disabledReason,
  tooltipSide,
  action,
  onPress,
  state,
  expectedDurationMs,
  accent,
  ...buttonProps
}: ButtonProps): ReactNode {
  const defaultAccent = useButtonDefaultAccent();
  const actionProps = resolveActionProps({
    action,
    onPress,
    state,
    expectedDurationMs,
  });
  return (
    <DisabledReasonTooltip
      disabledReason={disabledReason}
      side={tooltipSide}
      render={(triggerProps) => (
        <ButtonPressable
          {...mergeTooltipTriggerProps(
            { ...buttonProps, ...actionProps, accent: accent ?? defaultAccent },
            triggerProps,
          )}
        />
      )}
    />
  );
}

// A link navigates: an `action` would replace the press that opens it on native.
export interface ExternalLinkButtonProps extends Omit<ButtonProps, "action"> {
  /** URL outside the app. Dropped while the button is disabled or loading. */
  href: string;
  /** How the link opens. Defaults to an in-app browser sheet / a new tab. */
  openLinkBehavior?: ExternalOpenLinkBehavior;
}

export function ExternalLinkButton({
  href,
  openLinkBehavior = defaultExternalOpenLinkBehavior,
  onPress,
  ...buttonProps
}: ExternalLinkButtonProps): ReactNode {
  const linkHref = useLinkButtonHref({ ...buttonProps, href });
  return (
    <ExternalLink
      as={Button}
      // ExternalLink drops a falsy href on both platforms.
      href={linkHref ?? ""}
      openLinkBehavior={openLinkBehavior}
      role="link"
      onPress={onPress ?? undefined}
      {...buttonProps}
    />
  );
}

export interface InternalLinkButtonProps extends Omit<ButtonProps, "action"> {
  /** In-app destination. Dropped while the button is disabled or loading. */
  href: string;
}

/**
 * A button-shaped link to an in-app destination. react-native-web renders a
 * real `<a href>`; native ignores the href and routes from `onPress`, which
 * expo Router's `<Link asChild>` injects alongside it. An `onPress` that
 * navigates on web must call `event.preventDefault()`, as routers do, or the
 * browser follows the href too.
 */
export function InternalLinkButton({
  href,
  ...buttonProps
}: InternalLinkButtonProps): ReactNode {
  const linkHref = useLinkButtonHref({ ...buttonProps, href });
  return <Button {...buttonProps} href={linkHref} role="link" />;
}
