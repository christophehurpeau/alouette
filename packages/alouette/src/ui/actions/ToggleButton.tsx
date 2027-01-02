import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useControllableChecked } from "../../core/useControllableChecked";
import { mergeTooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import { ButtonPressable, type ButtonProps } from "./Button";
import { DisabledReasonTooltip } from "./DisabledReasonTooltip";
import { toggleAccessibilityProps } from "./toggleAccessibilityProps";

export interface ToggleButtonProps extends Omit<
  ButtonProps,
  | "variant"
  | "accent"
  | "state"
  | "expectedDurationMs"
  | "action"
  | "onPress"
  | "role"
  | "href"
> {
  /** Controlled state. */
  pressed?: boolean;
  /** Initial state for uncontrolled usage. Released by default. */
  defaultPressed?: boolean;
  /** Called with the state the press asks for. */
  onPressedChange?: (pressed: boolean) => void;
  /**
   * The accent of the pressed state; released, the toggle is neutral.
   * Defaults to the inherited accent, or `brand` outside an accent scope.
   */
  accent?: Accent;
  /**
   * A number after the label, in tabular figures so the width holds when it
   * changes: a reaction's count. Name the toggle with an `aria-label` that
   * reads it ("Like, 4") when the label is an emoji.
   */
  count?: number;
}

/**
 * A button that stays pressed: a reaction, a favorite. Every state
 * wears the `tonal` material, neutral released and accented pressed, and a
 * pressed toggle keeps its `activeIcon`, so the state is not told by color
 * alone.
 */
export function ToggleButton({
  pressed: pressedProp,
  defaultPressed,
  onPressedChange,
  accent,
  disabledReason,
  tooltipSide,
  ...buttonProps
}: ToggleButtonProps): ReactNode {
  const [pressed, setPressed] = useControllableChecked({
    checked: pressedProp,
    defaultChecked: defaultPressed,
    onValueChange: onPressedChange,
  });
  return (
    <DisabledReasonTooltip
      disabledReason={disabledReason}
      side={tooltipSide}
      render={(triggerProps) => (
        <ButtonPressable
          {...mergeTooltipTriggerProps(buttonProps, triggerProps)}
          {...toggleAccessibilityProps(pressed)}
          variant="tonal"
          accent={pressed ? accent : "neutral"}
          iconActive={pressed}
          onPress={() => {
            setPressed(!pressed);
          }}
        />
      )}
    />
  );
}
