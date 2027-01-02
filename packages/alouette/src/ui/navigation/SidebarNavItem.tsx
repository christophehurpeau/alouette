import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { tv } from "../../core/tv";
import { useGroundWarningRef } from "../../core/useGroundWarningRef";
import { PressableBox } from "../actions/PressableBox";
import type { AccentScopeProps } from "../containers/AccentScope";
import type { SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import {
  NavItemCountBadge,
  type NavItemCountProps,
  navItemAccessibleName,
  useVisibleNavItemCount,
} from "./NavItemCount";
import { useSidebarNavContext } from "./SidebarNavContext";
import { isModifiedPress } from "./isModifiedPress";

// The rows are `PressableBox`'s `soft` material — no ground at rest, a surface
// tone on hover — with its inset focus ring, like every soft pressable. The
// selected one adds a chip raised out of the sidebar's lowered ground — the
// same material as a SegmentedBar chip — which cross-fades on opacity, so its
// ground and its shadow arrive together. The chip is painted under the ring:
// it sits behind the row's content (`-z-1`, above the pressable's own ground),
// where a chip on the default layer would cover the inset ring of the current
// row. The pressable drops `soft`'s clip, which would cut the chip's shadow.
// A row is `rounded-sm` rather than a pill, so the navigation reads as a menu
// apart from the pill controls around it. It is laid out as a `Select`
// trigger is (`px-m`, `gap-xs` after a 20px icon), so in an `AppSidebar` the
// rows' icons, labels and counts line up with the selects' icons, values and
// carets above them.
const sidebarNavItemVariants = tv({
  slots: {
    pressable:
      "relative flex-row items-center gap-xs overflow-visible rounded-sm px-m min-h-control-md",
    chip: "absolute inset-0 -z-1 rounded-sm transition-opacity duration-fast ease-standard",
    foreground: "transition-[color] duration-fast ease-standard",
    label: "flex-1 select-none text-base",
  },
  variants: {
    selected: {
      true: { chip: "opacity-100" },
      false: { chip: "opacity-0" },
    },
    disabled: {
      true: { chip: "bg-interactive-filled-disabled" },
      false: { chip: "bg-emphasis shadow-s" },
    },
  },
  // The label tint depends on both: an enabled row brightens from muted to
  // sharp on hover and on keyboard focus, a disabled one never reacts.
  compoundVariants: [
    {
      selected: true,
      disabled: false,
      class: { foreground: "text-on-emphasis" },
    },
    {
      selected: false,
      disabled: false,
      class: {
        foreground:
          "text-muted group-hover:text-sharp group-focus-visible:text-sharp",
      },
    },
    {
      selected: true,
      disabled: true,
      class: { foreground: "text-disabled-sharp" },
    },
    {
      selected: false,
      disabled: true,
      class: { foreground: "text-disabled-muted" },
    },
  ],
  defaultVariants: { selected: false, disabled: false },
});

export interface SidebarNavItemProps extends NavItemCountProps {
  /**
   * Destination, matched against the SidebarNav's value to mark the item
   * current. Renders a real `<a href>` on web (native ignores it); expo
   * Router's `<Link asChild>` injects it, so it does not have to be written
   * twice.
   */
  href?: string;
  /** The visible text, and the accessible name. */
  label: string;
  /** Before the label. */
  icon?: SVGIconElement;
  /**
   * Replaces `icon` while the item is hovered, focused or pressed, and for as
   * long as it is the current destination: a duotone twin of `icon`, usually.
   */
  activeIcon?: SVGIconElement;
  /** Accent tinting `activeIcon`, so the glyph changes color as well as weight. */
  activeAccent?: AccentScopeProps["accent"];
  disabled?: boolean;
  /**
   * Handles the press instead of the group's `onValueChange`: this is what
   * `<Link asChild>` injects. A SidebarNav whose items carry `onPress` must be
   * controlled: its internal value never updates. A handler that navigates on
   * web must call `event.preventDefault()`, as routers do.
   */
  onPress?: (event: GestureResponderEvent) => void;
}

export function SidebarNavItem({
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
}: SidebarNavItemProps): ReactNode {
  const {
    value: currentValue,
    onSelect,
    disabled: navDisabled,
  } = useSidebarNavContext();
  const visibleCount = useVisibleNavItemCount(count);
  const selected = href !== undefined && currentValue === href;
  const isDisabled = disabled === true || navDisabled === true;
  const styles = sidebarNavItemVariants({ selected, disabled: isDisabled });

  const chipRef = useGroundWarningRef(
    undefined,
    "selectedRow",
    selected && !isDisabled,
  );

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
    <PressableBox
      variant="soft"
      role="link"
      // A disabled Pressable never sees the press, so dropping the href is the
      // only thing that stops the browser from following the link anyway.
      href={isDisabled ? undefined : href}
      aria-current={selected ? "page" : undefined}
      aria-label={navItemAccessibleName(label, count, countLabel)}
      aria-disabled={isDisabled}
      disabled={isDisabled}
      className={styles.pressable()}
      onPress={onPress ?? selectHref}
    >
      <View ref={chipRef} className={styles.chip()} />
      {icon ? (
        <InteractiveIcon
          icon={icon}
          activeIcon={activeIcon}
          activeAccent={activeAccent}
          active={selected}
          disabled={isDisabled}
          size={20}
          className={styles.foreground()}
        />
      ) : null}
      <Text
        numberOfLines={1}
        className={styles.label({ class: styles.foreground() })}
      >
        {label}
      </Text>
      {visibleCount ? (
        <NavItemCountBadge
          {...visibleCount}
          accent={countAccent}
          disabled={isDisabled}
        />
      ) : null}
    </PressableBox>
  );
}
