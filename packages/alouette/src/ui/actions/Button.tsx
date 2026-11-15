import { CheckCircleRegularIcon } from "alouette-icons/phosphor-icons/CheckCircle";
import { WarningDuotoneIcon } from "alouette-icons/phosphor-icons/Warning";
import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useEffect,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import type { VariantProps } from "tailwind-variants";
import type { Density, controlHeightsPx } from "../../controlSizes";
import type { Accent, AccentOrNeutral } from "../../core/AlouetteConfig";
import { useDensity } from "../../core/DensityContext";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { ExternalLink } from "../../expo/ExternalLink";
import {
  type ExternalOpenLinkBehavior,
  defaultExternalOpenLinkBehavior,
} from "../../expo/ExternalLink.shared";
import { AccentScope } from "../containers/AccentScope";
import type { TooltipProps } from "../containers/Tooltip";
import { mergeTooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import {
  type CircularProgressSize,
  IndeterminateCircularProgress,
  indeterminateCircularProgressExitDurationMs,
} from "../feedback/CircularProgress";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import {
  DisabledReasonTooltip,
  hasDisabledReason,
} from "./DisabledReasonTooltip";
import { PressableBox, type PressableBoxProps } from "./PressableBox";

/** `lg` is the prominent call to action of a landing page or a hero. */
export type ButtonSize = keyof (typeof controlHeightsPx)["comfortable"];

interface ButtonSizeMetrics {
  iconSize: number;
  terminalIconSize: number;
  spinnerSize: CircularProgressSize;
}

// Pace of the spinner for a `loading` state whose caller gave no
// `expectedDurationMs` — a `Button` driven by a store or a `SplitButton`. The
// lowest order of magnitude, as for any unknown duration.
const unknownLoadingDurationMs = 100;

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
    text: "font-body-bold text-center shrink transition-opacity duration-fade",
    icon: "",
    terminalIcon: "text-accent",
    overlayIconContainer: "absolute inset-0 flex-center",
  },
  variants: {
    size: {
      sm: {
        frame: "rounded-full px-sm gap-xxs min-h-control-sm",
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
    dimmed: {
      true: { text: "opacity-30", icon: "opacity-30" },
      false: {},
    },
  },
  compoundVariants: [
    {
      variant: "tonal",
      disabled: false,
      class: { text: "text-on-tonal", icon: "text-on-tonal" },
    },
    {
      variant: "filled",
      disabled: false,
      class: { text: "text-on-accent", icon: "text-on-accent" },
    },
    {
      variant: "outlined",
      disabled: false,
      class: { text: "text-sharp", icon: "text-sharp" },
    },
    {
      variant: "soft",
      disabled: false,
      class: { text: "text-accent underline", icon: "text-accent" },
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
      variant: "soft",
      disabled: true,
      class: { icon: "text-disabled-muted", text: "text-disabled-muted" },
    },
  ],
  defaultVariants: { size: "md", variant: "tonal" },
});

interface ButtonSizeProps {
  /** `lg` is for the prominent call to action of a landing page or a hero. */
  size?: ButtonSize;
}

export type ButtonState = "failed" | "loading" | "success";

function resolveTerminalIcon(state: ButtonState | undefined): {
  terminalIcon: SVGIconElement | undefined;
  terminalIconAccent: Accent | undefined;
} {
  if (state === "success") {
    return {
      terminalIcon: <CheckCircleRegularIcon />,
      terminalIconAccent: "success",
    };
  }
  if (state === "failed") {
    return {
      terminalIcon: <WarningDuotoneIcon />,
      terminalIconAccent: "danger",
    };
  }
  return { terminalIcon: undefined, terminalIconAccent: undefined };
}

export interface ButtonProps
  extends Omit<PressableBoxProps, "children" | "variant">, ButtonSizeProps {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  icon?: SVGIconElement;
  /** Replaces `icon` while the button is hovered, focused or pressed. */
  activeIcon?: SVGIconElement;
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  accent?: AccentOrNeutral;
  text: ReactNode;
  state?: ButtonState;
  /**
   * The order of magnitude, in ms, the `loading` state is expected to last
   * on a fast network (`100`, `1_000`, `10_000`, `60_000`…; the lowest in
   * doubt), which paces the spinner's fill. Pass it whenever `state` can be
   * `"loading"`; `ActionButton` requires it. Defaults to 100.
   */
  expectedDurationMs?: number;
  /**
   * Why the button is disabled. A non-empty reason disables it, describes it
   * with the reason and, on web, shows the reason on hover.
   */
  disabledReason?: string | null;
  /**
   * The side of the button the `disabledReason` panel opens on, on web —
   * `left` or `right` beside a button in a vertical strip pinned to an edge of
   * the screen. Default and fallback are `Tooltip`'s `side`.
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
  state?: ButtonState;
}

function isButtonDisabled({
  disabled,
  disabledReason,
  state,
}: IsButtonDisabledParams): boolean {
  return (
    disabled === true || hasDisabledReason(disabledReason) || state != null
  );
}

function ButtonPressable({
  icon,
  activeIcon,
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
}: Omit<ButtonProps, "disabledReason" | "tooltipSide">): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const density = useDensity();
  const isLoading = state === "loading";

  // Keep the spinner (and the disabled look) mounted past `state` leaving
  // "loading" so the ring's complete-then-fade animation can finish, and the
  // background transitions back in step with it, instead of both being cut
  // off mid-animation.
  const [showSpinner, setShowSpinner] = useState(isLoading);
  useEffect(() => {
    if (isLoading) {
      setShowSpinner(true);
      return undefined;
    }
    const timer = setTimeout(() => {
      setShowSpinner(false);
    }, indeterminateCircularProgressExitDurationMs);
    return () => {
      clearTimeout(timer);
    };
  }, [isLoading]);

  const { terminalIcon, terminalIconAccent } = resolveTerminalIcon(state);
  const hasOverlayIcon = showSpinner || terminalIcon !== undefined;

  const isDisabled = isButtonDisabled({ disabled, state });
  const { iconSize, terminalIconSize, spinnerSize } =
    buttonSizeMetrics[density][size];
  const styles = buttonVariants({
    size,
    variant,
    disabled: isDisabled,
    dimmed: hasOverlayIcon,
  });

  return (
    <PressableBox
      accent={accent}
      variant={variant}
      disabled={isDisabled}
      forceStyle={forceStyle}
      className={styles.frame({ className })}
      {...pressableProps}
    >
      {hasOverlayIcon ? (
        <View className={styles.overlayIconContainer()}>
          {showSpinner || !terminalIcon ? (
            <IndeterminateCircularProgress
              loading={isLoading}
              expectedDurationMs={
                expectedDurationMs ?? unknownLoadingDurationMs
              }
              accent={accent}
              size={spinnerSize}
            />
          ) : (
            <AccentScope accent={terminalIconAccent}>
              <Icon
                icon={terminalIcon}
                className={styles.terminalIcon()}
                size={terminalIconSize}
              />
            </AccentScope>
          )}
        </View>
      ) : null}
      {icon ? (
        <InteractiveIcon
          icon={icon}
          activeIcon={activeIcon}
          // A pinned state in a story has to swap the glyph too, the CSS
          // hover/focus/press the swap listens on never firing there.
          active={forceStyle !== undefined}
          disabled={isDisabled}
          className={styles.icon()}
          size={iconSize}
        />
      ) : null}
      <Text aria-disabled={isDisabled} className={styles.text()}>
        {text}
      </Text>
    </PressableBox>
  );
}

export function Button({
  disabledReason,
  tooltipSide,
  ...buttonProps
}: ButtonProps): ReactNode {
  return (
    <DisabledReasonTooltip
      disabledReason={disabledReason}
      side={tooltipSide}
      render={(triggerProps) => (
        <ButtonPressable
          {...mergeTooltipTriggerProps(buttonProps, triggerProps)}
        />
      )}
    />
  );
}

export interface ExternalLinkButtonProps extends ButtonProps {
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
  return (
    <ExternalLink
      as={Button}
      // A disabled Pressable never sees the press that would cancel the
      // navigation, so the href has to go with it — ExternalLink drops a falsy
      // one on both platforms.
      href={isButtonDisabled(buttonProps) ? "" : href}
      openLinkBehavior={openLinkBehavior}
      role="link"
      onPress={onPress ?? undefined}
      {...buttonProps}
    />
  );
}

export interface InternalLinkButtonProps extends ButtonProps {
  href: string;
}

export function InternalLinkButton({
  href: _href,
  ...buttonProps
}: InternalLinkButtonProps): ReactNode {
  return <Button {...buttonProps} role="link" />;
}
