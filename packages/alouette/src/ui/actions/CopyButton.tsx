import {
  CopyDuotoneIcon,
  CopyRegularIcon,
} from "alouette-icons/phosphor-icons/Copy";
import type { ReactNode } from "react";
import { mergeTooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import type { SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { ButtonPressable, type ButtonProps } from "./Button";
import { DisabledReasonTooltip } from "./DisabledReasonTooltip";
import { IconButtonPressable, type IconButtonProps } from "./IconButton";
import { type CopyValue, useCopyToClipboard } from "./useCopyToClipboard";

interface CopyProps {
  /**
   * What is copied. A function is called on each press, for a value that is
   * built or fetched then: a promise shows the button's spinner.
   */
  value: CopyValue;
  /** Defaults to a copy glyph. A link glyph suits "Copy link". */
  icon?: SVGIconElement;
  /**
   * Names the button while it confirms a copy, and is announced. With a
   * `text`, it is also shown in its place.
   */
  copiedLabel?: string;
  /** Announced when the copy failed. */
  failedLabel?: string;
  /**
   * Receives what made the copy fail (a refused permission, a page without
   * HTTPS, `value` rejecting). The button shows the failure either way;
   * without a handler, the error is left as an unhandled rejection.
   */
  onCopyError?: (error: unknown) => void;
}

type DrivenProp = "action" | "href" | "onPress" | "role" | "state";

export interface CopyIconButtonProps
  extends CopyProps, Omit<IconButtonProps, DrivenProp | "aria-label" | "icon"> {
  text?: undefined;
  /** Say what is copied when several are on screen: "Copy the API key". */
  "aria-label"?: string;
}

export interface CopyTextButtonProps
  extends CopyProps, Omit<ButtonProps, DrivenProp | "icon" | "text"> {
  /** Shows a label beside the glyph: "Copy link". */
  text: string;
}

export type CopyButtonProps = CopyIconButtonProps | CopyTextButtonProps;

/**
 * Copies a value to the clipboard and confirms it in place, in the button's
 * own success state: an `IconButton`, or a `Button` when given a `text`.
 */
export function CopyButton({
  value,
  icon = <CopyRegularIcon />,
  activeIcon = <CopyDuotoneIcon />,
  copiedLabel = "Copied",
  failedLabel = "Copy failed",
  onCopyError,
  disabledReason,
  tooltipSide,
  ...buttonProps
}: CopyButtonProps): ReactNode {
  const { copy, state, announcement } = useCopyToClipboard({
    value,
    copiedLabel,
    failedLabel,
    onCopyError,
  });
  const label = buttonProps["aria-label"] ?? buttonProps.text ?? "Copy";
  const drivenProps = {
    icon,
    activeIcon,
    state,
    "aria-label": state === "success" ? copiedLabel : label,
    onPress: copy,
  };

  return (
    <>
      <DisabledReasonTooltip
        disabledReason={disabledReason}
        side={tooltipSide}
        render={(triggerProps) =>
          buttonProps.text === undefined ? (
            <IconButtonPressable
              {...mergeTooltipTriggerProps(buttonProps, triggerProps)}
              {...drivenProps}
            />
          ) : (
            <ButtonPressable
              {...mergeTooltipTriggerProps(buttonProps, triggerProps)}
              {...drivenProps}
              successText={copiedLabel}
            />
          )
        }
      />
      {/* Beside the button, whose children are read as its name only. */}
      <Text role="status" aria-live="polite" className="sr-only">
        {announcement}
      </Text>
    </>
  );
}
