import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";

export interface NavItemCountProps {
  /**
   * A count of what waits at the destination (unread, pending). Shown as a
   * pill after the label, or as a dot on an icon-only `NavBar` item, and
   * spoken in the item's accessible name. Nothing renders below 1.
   */
  count?: number;
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  countAccent?: AccentOrNeutral;
  /**
   * Speaks the count after the label, in the item's accessible name:
   * `"Inbox, 3 unread"` from `(count) => \`${count} unread\``. Defaults to the
   * number alone.
   */
  countLabel?: (count: number) => string;
}

export function isVisibleCount(count: number | undefined): count is number {
  return count !== undefined && count > 0;
}

export function navItemAccessibleName(
  label: string,
  count: number | undefined,
  countLabel: (count: number) => string = String,
): string {
  return isVisibleCount(count) ? `${label}, ${countLabel(count)}` : label;
}

// The ground is the accent's ink rather than its fill: `accent` clears 3:1
// against every chip and bar in both modes, where the filled ground sinks into
// a dark selected chip. A disabled item's count turns gray with its label.
// The pill is a `Badge` of size `sm` in shape (its `px-xs` around `text-xs`
// digits), at a fixed height so one digit makes a circle.
// Both are hidden from assistive tech: the item's accessible name already
// carries the count, so it would be announced twice.
const navItemCountVariants = tv({
  slots: {
    pill: "shrink-0 self-center flex-center h-[22px] min-w-[22px] px-xs rounded-full",
    digits: "font-body-bold text-xs text-screen text-trim-cap",
    dot: "size-[8px] rounded-full",
  },
  variants: {
    disabled: {
      true: { pill: "bg-disabled-sharp", dot: "bg-disabled-sharp" },
      false: { pill: "bg-accent", dot: "bg-accent" },
    },
  },
});

interface NavItemCountBadgeProps {
  count: number;
  accent?: AccentOrNeutral;
  disabled: boolean;
  className?: string;
}

export function NavItemCountBadge({
  count,
  accent,
  disabled,
  className,
}: NavItemCountBadgeProps): ReactNode {
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  const styles = navItemCountVariants({ disabled });
  return (
    <Box
      aria-hidden
      accent={resolvedAccent}
      className={styles.pill({ class: className })}
    >
      <Text className={styles.digits()}>{count}</Text>
    </Box>
  );
}

interface NavItemCountDotProps {
  accent?: AccentOrNeutral;
  disabled: boolean;
}

/** The pill as a dot, for an icon-only item with no room for digits. */
export function NavItemCountDot({
  accent,
  disabled,
}: NavItemCountDotProps): ReactNode {
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  return (
    <Box
      aria-hidden
      accent={resolvedAccent}
      className={navItemCountVariants({ disabled }).dot()}
    />
  );
}
