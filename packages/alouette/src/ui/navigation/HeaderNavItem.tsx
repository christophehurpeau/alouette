import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import type { AccentScopeProps } from "../containers/AccentScope";
import type { SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { useHeaderNavContext } from "./HeaderNavContext";
import { isModifiedPress } from "./isModifiedPress";

// The affordance is `PressableBox`'s `soft` fill, the same one every other
// pressable of the bar carries — `rounded-sm`, like the brand and the account
// beside it; the underline is the *state* on top of it — the current
// destination — so it takes the accent rather than an `interactive-*` token and
// never reacts to hover.
// It is absolutely placed instead of being a `border-b` on the pressable, which
// would follow the rounded corners into two hooks, and is inset by the
// pressable's own padding so it spans the label rather than the hover fill. It
// stands `bottom-xxs` above the target's bottom edge: lower, its ends would
// reach into the rounded corners, which the pressable clips. It cross-fades on
// opacity, as the SegmentedItem chip does, so an unselected item reserves its
// space and the row never shifts.
const headerNavItemVariants = tv({
  slots: {
    pressable:
      "relative flex-row items-center gap-xs min-h-control-md rounded-sm px-xs md:px-sm",
    underline:
      "absolute inset-x-xs md:inset-x-sm bottom-xxs h-[2px] rounded-full transition-opacity duration-fast ease-standard",
    foreground: "transition-[color] duration-fast ease-standard",
    label: "select-none font-body-bold text-sm lg:text-base",
    // `Badge` pins itself with `self-start`, which wins over the row's
    // `items-center` and hangs it from the top of the 44px target. This wrapper
    // is what the row aligns instead, so the badge rides at the label's height.
    badge: "self-center",
  },
  variants: {
    selected: {
      true: { underline: "opacity-100" },
      false: { underline: "opacity-0" },
    },
    // A disabled current destination takes the grayscale underline rather than
    // the accent one.
    disabled: {
      true: { underline: "bg-disabled-interactive" },
      false: { underline: "bg-accent" },
    },
  },
  // The label tint depends on both: an enabled destination brightens from
  // muted to sharp on hover and on keyboard focus, a disabled one never reacts.
  compoundVariants: [
    { selected: true, disabled: false, class: { foreground: "text-sharp" } },
    {
      selected: false,
      disabled: false,
      class: {
        foreground:
          "text-muted group-hover:text-sharp group-focus-visible:text-sharp",
      },
    },
    { disabled: true, class: { foreground: "text-disabled-muted" } },
  ],
  defaultVariants: { selected: false, disabled: false },
});

export interface HeaderNavItemProps {
  /**
   * Destination, matched against the `HeaderNav`'s value to mark the item
   * current. Renders a real `<a href>` on web (native ignores it); expo
   * Router's `<Link asChild>` injects it, so it does not have to be written
   * twice.
   */
  href?: string;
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
  /**
   * Trailing count or status rendered after the label, inside the same
   * pressable, typically a `Badge`.
   */
  badge?: ReactNode;
  /** Names the destination when a `badge` leaves the visible label incomplete. */
  "aria-label"?: string;
  disabled?: boolean;
  /**
   * Handles the press instead of the group's `onValueChange`: this is what
   * `<Link asChild>` injects. A `HeaderNav` whose items carry `onPress` must be
   * controlled, its internal value never updates. A handler that navigates on
   * web must call `event.preventDefault()`, as routers do.
   */
  onPress?: (event: GestureResponderEvent) => void;
}

export function HeaderNavItem({
  href,
  label,
  icon,
  activeIcon,
  activeAccent,
  badge,
  "aria-label": ariaLabel,
  disabled,
  onPress,
}: HeaderNavItemProps): ReactNode {
  const {
    value: currentValue,
    onSelect,
    disabled: navDisabled,
  } = useHeaderNavContext();
  const selected = href !== undefined && currentValue === href;
  const isDisabled = disabled === true || navDisabled === true;
  const styles = headerNavItemVariants({ selected, disabled: isDisabled });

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
      aria-label={ariaLabel}
      aria-disabled={isDisabled}
      disabled={isDisabled}
      className={styles.pressable()}
      onPress={onPress ?? selectHref}
    >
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
      {badge ? <View className={styles.badge()}>{badge}</View> : null}
      <View className={styles.underline()} />
    </PressableBox>
  );
}
