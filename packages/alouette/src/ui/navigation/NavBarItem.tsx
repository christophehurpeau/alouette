import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { SVGIconElement } from "../primitives/Icon";
import {
  SegmentedItem,
  type SegmentedItemProps,
} from "../selection/SegmentedItem";
import { useNavBarContext } from "./NavBarContext";
import {
  NavItemCountBadge,
  NavItemCountDot,
  type NavItemCountProps,
  navItemAccessibleName,
  useVisibleNavItemCount,
} from "./NavItemCount";
import { isModifiedPress } from "./isModifiedPress";

export interface NavBarItemProps extends NavItemCountProps {
  /**
   * Destination, matched against the NavBar's value to mark the item current.
   * Renders a real `<a href>` on web (native ignores it); expo Router's
   * `<Link asChild>` injects it, so it does not have to be written twice.
   */
  href?: string;
  /**
   * The visible text, and the accessible name. In an icon bar, the name only.
   */
  label: string;
  /** Before the label. Required in an icon bar, which shows it alone. */
  icon?: SVGIconElement;
  /**
   * Replaces `icon` while the item is hovered, focused or pressed, and for as
   * long as it is the current destination: a duotone twin of `icon`, usually.
   */
  activeIcon?: SVGIconElement;
  /** Accent tinting `activeIcon`, so the glyph changes color as well as weight. */
  activeAccent?: SegmentedItemProps["activeAccent"];
  disabled?: boolean;
  /**
   * Handles the press instead of the group's `onValueChange`: this is what
   * `<Link asChild>` injects. A `NavBar` whose items carry `onPress` must be
   * controlled, its internal value never updates. A handler that navigates on
   * web must call `event.preventDefault()`, as routers do.
   */
  onPress?: SegmentedItemProps["onPress"];
}

export function NavBarItem({
  href,
  label,
  icon,
  activeIcon,
  activeAccent,
  count,
  countAccent,
  countLabel,
  disabled,
  onPress,
}: NavBarItemProps): ReactNode {
  const {
    value: currentValue,
    onSelect,
    disabled: navBarDisabled,
    orientation,
    stretch,
    variant,
  } = useNavBarContext();
  const visibleCount = useVisibleNavItemCount(count);
  const selected = href !== undefined && currentValue === href;
  const isDisabled = disabled === true || navBarDisabled === true;

  // Routing is the app's job, through the group's onValueChange or an item
  // onPress, so the anchor must not navigate on its own.
  const selectHref =
    href === undefined
      ? undefined
      : (event: GestureResponderEvent) => {
          if (isModifiedPress(event)) return;
          event.preventDefault();
          onSelect(href);
        };

  return (
    <SegmentedItem
      role="link"
      // A disabled Pressable never sees the press, so dropping the href is the
      // only thing that stops the browser from following the link anyway.
      href={isDisabled ? undefined : href}
      aria-current={selected ? "page" : undefined}
      aria-disabled={isDisabled}
      aria-label={navItemAccessibleName(label, count, countLabel)}
      label={label}
      icon={icon}
      activeIcon={activeIcon}
      activeAccent={activeAccent}
      badge={
        visibleCount ? (
          <NavItemCountBadge
            {...visibleCount}
            accent={countAccent}
            disabled={isDisabled}
            // The chip's `gap-xxs` suits an icon; a count needs more air.
            className="ml-xxs"
          />
        ) : null
      }
      dot={
        visibleCount ? (
          <NavItemCountDot
            phase={visibleCount.phase}
            accent={countAccent}
            disabled={isDisabled}
          />
        ) : null
      }
      selected={selected}
      disabled={isDisabled}
      orientation={orientation}
      stretch={stretch}
      variant={variant}
      onPress={onPress ?? selectHref}
    />
  );
}
