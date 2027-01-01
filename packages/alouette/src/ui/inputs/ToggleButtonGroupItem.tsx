import type { ReactNode } from "react";
import { toggleAccessibilityProps } from "../actions/toggleAccessibilityProps";
import type { SVGIconElement } from "../primitives/Icon";
import { SegmentedItem } from "../selection/SegmentedItem";
import { useToggleButtonGroupContext } from "./ToggleButtonGroupContext";

export interface ToggleButtonGroupItemProps {
  value: string;
  label: string;
  /**
   * Accessible name, for a `label` shortened to fit ("M" for Monday). Defaults
   * to `label`.
   */
  "aria-label"?: string;
  /** Leading icon, and the only visible content in an icon group. */
  icon?: SVGIconElement;
  /**
   * Replaces `icon` while the item is hovered, focused or pressed down, and for
   * as long as it stays on.
   */
  activeIcon?: SVGIconElement;
  disabled?: boolean;
}

export function ToggleButtonGroupItem({
  value,
  label,
  "aria-label": ariaLabel,
  icon,
  activeIcon,
  disabled,
}: ToggleButtonGroupItemProps): ReactNode {
  const {
    values,
    onToggle,
    disabled: groupDisabled,
    compact,
    stretch,
    variant,
  } = useToggleButtonGroupContext();
  const pressed = values.includes(value);
  const isDisabled = disabled === true || groupDisabled === true;

  return (
    <SegmentedItem
      {...toggleAccessibilityProps(pressed)}
      deselectable
      aria-disabled={isDisabled}
      label={label}
      aria-label={ariaLabel}
      icon={icon}
      activeIcon={activeIcon}
      selected={pressed}
      disabled={isDisabled}
      compact={compact}
      stretch={stretch}
      variant={variant}
      onPress={() => {
        onToggle(value);
      }}
    />
  );
}
