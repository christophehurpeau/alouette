import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { Box } from "../containers/Box";
import { Badge } from "../data/Badge";
import { View } from "../primitives/View";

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

interface NavItemCountBadgeProps {
  count: number;
  accent?: AccentOrNeutral;
}

// Hidden from assistive tech: the item's accessible name already carries the
// count, so the pill would be announced twice. `Badge` pins itself with
// `self-start`, so the wrapper is what the row centers.
export function NavItemCountBadge({
  count,
  accent,
}: NavItemCountBadgeProps): ReactNode {
  return (
    <View aria-hidden className="shrink-0 self-center">
      <Badge accent={accent} size="sm" variant="solid.enabled">
        {count}
      </Badge>
    </View>
  );
}

interface NavItemCountDotProps {
  accent?: AccentOrNeutral;
}

/** The pill's color as a dot, for an icon-only item with no room for digits. */
export function NavItemCountDot({ accent }: NavItemCountDotProps): ReactNode {
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  return (
    <Box
      aria-hidden
      accent={resolvedAccent}
      className="size-[8px] rounded-full bg-enabled"
    />
  );
}
