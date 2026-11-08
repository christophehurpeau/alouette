import type { ReactNode } from "react";
import { Tooltip } from "../containers/Tooltip";
import type { TooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import { mergeTooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import { hasDisabledReason } from "./DisabledReasonTooltip";
import type { IconButtonProps } from "./IconButton";
import { IconButtonPressable } from "./IconButton";

/**
 * The label already names the button: describing it with the same text would
 * have a screen reader read it twice. Only the handlers opening the panel stay.
 */
function withoutDescription(
  triggerProps: TooltipTriggerProps,
): TooltipTriggerProps {
  return {
    ...triggerProps,
    "aria-describedby": undefined,
    accessibilityHint: undefined,
  };
}

export type TooltipIconButtonProps = IconButtonProps;

/**
 * An `IconButton` showing its `aria-label` on hover and keyboard focus on web,
 * so what it does is not left to the glyph. A non-empty `disabledReason` takes
 * the label's place in the panel and describes the button, as on
 * `IconButton`. Native has no hover: it renders as an `IconButton`.
 */
export function TooltipIconButton({
  disabledReason,
  ...iconButtonProps
}: TooltipIconButtonProps): ReactNode {
  const disabled = hasDisabledReason(disabledReason);
  return (
    <Tooltip
      content={disabled ? disabledReason : iconButtonProps["aria-label"]}
      render={(triggerProps) => (
        <IconButtonPressable
          {...mergeTooltipTriggerProps(
            iconButtonProps,
            disabled
              ? { ...triggerProps, disabled: true as const }
              : withoutDescription(triggerProps),
          )}
        />
      )}
    />
  );
}
