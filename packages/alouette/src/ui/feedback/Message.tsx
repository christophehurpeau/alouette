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
import { NeutralButtonsContext } from "../../core/NeutralButtonsContext";
import { tv } from "../../core/tv";
import { IconButton } from "../actions/IconButton";
import { AccentScope } from "../containers/AccentScope";
import { Box } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Paragraph } from "../primitives/Text";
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

interface MessageBaseProps {
  /**
   * Accent of the banner. `InfoMessage`, `ConfirmationMessage`,
   * `WarningMessage` and `ErrorMessage` set it with the `icon` of their
   * meaning.
   */
  accent: Accent;
  /** Padding and size of the icon; the text keeps its own. Defaults to `md`. */
  size?: MessageSize;
  /**
   * "surface" (default) is a raised banner. Use "flat" only when the message
   * already sits inside a raised surface (a Modal footer, a `surface` card).
   */
  variant?: MessageVariant;
  /** Before the text, in the accent's color. */
  icon: SVGIconElement;
  children?: ReactNode;
  /**
   * Interactive elements ending the message, right-aligned below its text: a
   * `DecisionBar` for a decision (Cancel and a primary action), a single
   * `Button` otherwise. Inside the banner, never beside it. They are neutral
   * by default: an accented one passes its `accent`, and is `filled` or `soft`.
   */
  actions?: ReactNode;
  /**
   * Makes the message a live region, for one rendered in response to
   * something that just happened: `alert` (assertive, a failure or a warning)
   * is announced as soon as the message mounts; `status` (polite) announces
   * its text changing while it stays mounted. Leave it out for a message
   * present from the first render, or inside a live region already
   * (`ActionErrorMessage`, a `role="alert"` wrapper).
   */
  role?: "alert" | "status";
}
interface MessagePropsWithDismiss extends MessageBaseProps {
  /**
   * Shows a dismiss button, and is called when it is pressed: the app removes
   * the message.
   */
  onDismiss: () => void;
  /** Accessible name of the dismiss button, required with `onDismiss`. */
  dismissIconAriaLabel: string;
}
interface MessagePropsWithoutDismiss extends MessageBaseProps {
  onDismiss?: undefined;
  dismissIconAriaLabel?: undefined;
}

export type MessageProps = MessagePropsWithDismiss | MessagePropsWithoutDismiss;

function liveRegionPoliteness(
  role: MessageBaseProps["role"],
): "assertive" | "polite" | undefined {
  if (role === "alert") return "assertive";
  if (role === "status") return "polite";
  return undefined;
}

export function Message({
  icon,
  size = "md",
  variant,
  accent,
  children,
  actions,
  onDismiss,
  dismissIconAriaLabel,
  role,
}: MessageProps): ReactNode {
  return (
    <AccentScope accent={accent}>
      <Box
        role={role}
        // role alone is web only: Android announces through aria-live.
        aria-live={liveRegionPoliteness(role)}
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
          <Paragraph className="text-base text-sharp">{children}</Paragraph>
          {actions === undefined ? null : (
            <AccentScope accent="neutral">
              <NeutralButtonsContext value>
                <View className="flex-row flex-wrap justify-end gap-m">
                  {actions}
                </View>
              </NeutralButtonsContext>
            </AccentScope>
          )}
        </View>
        {onDismiss ? (
          <IconButton
            icon={<XRegularIcon />}
            size={size === "lg" ? "md" : "sm"}
            variant="soft"
            // The target reaches into the frame's padding: a dismissible
            // message is no taller than one without the button, and the glyph,
            // inset in its target, lines up with the padding as the leading
            // icon does on the other side.
            className="-my-xs -mr-xs"
            // The frame is overflow-hidden: an outer ring would be clipped.
            withFocusVisibleOutline="inset"
            aria-label={dismissIconAriaLabel}
            onPress={onDismiss}
          />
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
