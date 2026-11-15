import type { ReactNode } from "react";
import { mergeTooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import { DisabledReasonTooltip } from "./DisabledReasonTooltip";
import type { IconButtonProps } from "./IconButton";
import { IconButtonPressable } from "./IconButton";

export type TooltipIconButtonProps = IconButtonProps;

/**
 * An `IconButton` showing its `aria-label` on hover and keyboard focus on web,
 * so what it does is not left to the glyph. The label is not also its
 * description, which a screen reader would read twice. A non-empty
 * `disabledReason` takes the label's place in the panel and describes the
 * button, as on `IconButton`. Native has no hover: it renders as an
 * `IconButton`.
 */
export function TooltipIconButton({
  disabledReason,
  tooltipSide,
  ...iconButtonProps
}: TooltipIconButtonProps): ReactNode {
  return (
    <DisabledReasonTooltip
      disabledReason={disabledReason}
      label={iconButtonProps["aria-label"]}
      side={tooltipSide}
      render={(triggerProps) => (
        <IconButtonPressable
          {...mergeTooltipTriggerProps(iconButtonProps, triggerProps)}
        />
      )}
    />
  );
}
