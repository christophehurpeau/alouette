import type { ReactNode } from "react";
import type { SVGIconElement } from "../primitives/Icon";
import {
  SegmentedItem,
  type SegmentedItemProps,
} from "../selection/SegmentedItem";
import { useTabsContext } from "./TabsContext";

export interface TabProps {
  /** The group's `value` while this tab is selected. */
  value: string;
  /**
   * The visible text, and the accessible name. In an icon group, the name only.
   */
  label: string;
  /** Before the label. Required in an icon group, which shows it alone. */
  icon?: SVGIconElement;
  /**
   * Replaces `icon` while the tab is hovered, focused or pressed, and for as
   * long as it is selected.
   */
  activeIcon?: SVGIconElement;
  /** Accent tinting `activeIcon`, so the glyph changes color as well as weight. */
  activeAccent?: SegmentedItemProps["activeAccent"];
  disabled?: boolean;
  /** Id of the panel this tab shows. Web only. */
  "aria-controls"?: string;
  /** For the `aria-labelledby` of that panel. */
  id?: string;
  /**
   * Runs instead of the group's `onValueChange`. Tabs whose items carry
   * `onPress` must be controlled: the internal value never updates.
   */
  onPress?: SegmentedItemProps["onPress"];
}

export function Tab({
  value,
  label,
  icon,
  activeIcon,
  activeAccent,
  disabled,
  onPress,
  ...props
}: TabProps): ReactNode {
  const {
    value: currentValue,
    onSelect,
    disabled: tabsDisabled,
    stretch,
    variant,
  } = useTabsContext();
  const selected = currentValue === value;
  const isDisabled = disabled === true || tabsDisabled === true;

  return (
    <SegmentedItem
      role="tab"
      aria-selected={selected}
      aria-disabled={isDisabled}
      label={label}
      icon={icon}
      activeIcon={activeIcon}
      activeAccent={activeAccent}
      selected={selected}
      disabled={isDisabled}
      stretch={stretch}
      variant={variant}
      onPress={
        onPress ??
        (() => {
          onSelect(value);
        })
      }
      {...props}
    />
  );
}
