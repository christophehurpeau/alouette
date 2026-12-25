import { CheckRegularIcon } from "alouette-icons/phosphor-icons/Check";
import { InfoRegularIcon } from "alouette-icons/phosphor-icons/Info";
import {
  WarningDuotoneIcon,
  WarningRegularIcon,
} from "alouette-icons/phosphor-icons/Warning";
import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import type { ReactNode } from "react";
import type { VariantProps } from "tailwind-variants";
import type { Except } from "type-fest";
import type { Accent } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { IconButton } from "../actions/IconButton";
import { AccentScope } from "../containers/AccentScope";
import { Box } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

const messageFrameVariants = tv({
  base: "flex-row overflow-hidden bg-highlight-accent",
  variants: {
    size: {
      sm: "gap-xs p-sm rounded-xs",
      md: "gap-m p-m rounded-sm",
      lg: "gap-l p-l rounded-md",
    },
    variant: {
      // Raised: the banner is its own layer above the screen background.
      surface: "shadow-m",
      // Flush: for a banner already inside a raised surface, where a second
      // elevation would read as a card stacked on a card.
      flat: "shadow-none border-border-muted border",
    },
    // With actions the body is taller than the icon: align the row to the top
    // so the icon and the dismiss button stay on the first line.
    hasActions: {
      true: "items-start",
      false: "items-center",
    },
  },
  defaultVariants: { size: "md", variant: "surface", hasActions: false },
});

type MessageVariantProps = VariantProps<typeof messageFrameVariants>;
type MessageSize = NonNullable<MessageVariantProps["size"]>;
export type MessageVariant = NonNullable<MessageVariantProps["variant"]>;

const ICON_SIZE: Record<MessageSize, number> = { sm: 20, md: 24, lg: 28 };
const DISMISS_BUTTON_SIZE: Record<MessageSize, number> = {
  sm: 24,
  md: 40,
  lg: 40,
};

interface MessageBaseProps {
  accent: Accent;
  size?: MessageSize;
  /**
   * "surface" (default) is a raised banner. Use "flat" only when the message
   * already sits inside a raised surface (a Modal footer, a `surface` card).
   */
  variant?: MessageVariant;
  icon: SVGIconElement;
  children?: ReactNode;
  /**
   * Interactive elements ending the message, right-aligned below its text: a
   * `DecisionBar` for a decision (Cancel and a primary action), a single
   * `Button` otherwise. Inside the banner, never beside it.
   */
  actions?: ReactNode;
}
interface MessagePropsWithDismiss extends MessageBaseProps {
  onDismiss: () => void;
  dismissIconAriaLabel: string;
}
interface MessagePropsWithoutDismiss extends MessageBaseProps {
  onDismiss?: undefined;
  dismissIconAriaLabel?: undefined;
}

export type MessageProps = MessagePropsWithDismiss | MessagePropsWithoutDismiss;

export function Message({
  icon,
  size = "md",
  variant,
  accent,
  children,
  actions,
  onDismiss,
  dismissIconAriaLabel,
}: MessageProps): ReactNode {
  const dismissDiameter = DISMISS_BUTTON_SIZE[size];
  return (
    <AccentScope accent={accent}>
      <Box
        className={messageFrameVariants({
          size,
          variant,
          hasActions: actions !== undefined,
        })}
      >
        <Icon icon={icon} size={ICON_SIZE[size]} className="text-accent" />
        {/* React Native defaults flexShrink to 0: without `shrink` the body
            keeps its content width and pushes the dismiss button out of the
            frame instead of wrapping. */}
        <View className="shrink grow gap-m">
          <Text className="text-base text-sharp">{children}</Text>
          {actions === undefined ? null : (
            <View className="flex-row flex-wrap justify-end gap-m">
              {actions}
            </View>
          )}
        </View>
        {onDismiss ? (
          <Box
            style={{ width: dismissDiameter, height: dismissDiameter }}
            className="shrink-0 flex-center"
          >
            <IconButton
              icon={<XRegularIcon />}
              iconSize={size === "sm" ? "fill" : undefined}
              size={dismissDiameter}
              variant="soft"
              // The frame is overflow-hidden: an outer ring would be clipped.
              withFocusVisibleOutline="inset"
              aria-label={dismissIconAriaLabel}
              onPress={onDismiss}
            />
          </Box>
        ) : null}
      </Box>
    </AccentScope>
  );
}

type AccentMessageProps = Except<MessageProps, "accent" | "icon">;

export function InfoMessage(props: AccentMessageProps): ReactNode {
  return <Message {...props} accent="info" icon={<InfoRegularIcon />} />;
}

export function ConfirmationMessage(props: AccentMessageProps): ReactNode {
  return <Message {...props} accent="success" icon={<CheckRegularIcon />} />;
}

export function WarningMessage(props: AccentMessageProps): ReactNode {
  return <Message {...props} accent="warning" icon={<WarningRegularIcon />} />;
}

export function ErrorMessage(props: AccentMessageProps): ReactNode {
  return <Message {...props} accent="danger" icon={<WarningDuotoneIcon />} />;
}
