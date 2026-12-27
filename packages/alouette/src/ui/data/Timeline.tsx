import { Children, type ReactNode, isValidElement, useMemo } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { Box } from "../containers/Box";
import {
  TimelineItemContextProvider,
  type TimelineItemContextValue,
} from "./TimelineContext";

interface TimelineSlotProps extends TimelineItemContextValue {
  children: ReactNode;
}

function TimelineSlot({
  first,
  last,
  accent,
  children,
}: TimelineSlotProps): ReactNode {
  const context = useMemo(
    () => ({ first, last, accent }),
    [first, last, accent],
  );
  return (
    <TimelineItemContextProvider value={context}>
      {children}
    </TimelineItemContextProvider>
  );
}

export interface TimelineProps {
  /** Names the list for assistive tech, when no heading above it does. */
  "aria-label"?: string;
  /**
   * Accent of the markers, never of the content; an item's own `accent` wins.
   * Defaults to the inherited accent, or `brand` outside an accent scope.
   */
  accent?: AccentOrNeutral;
  /** `TimelineItem`s, in the order they are read. */
  children: ReactNode;
  className?: string;
}

/**
 * Vertical sequence of dated events (an activity feed, an order history, an
 * audit log), each `TimelineItem` joined to the next one by a line.
 */
export function Timeline({
  "aria-label": ariaLabel,
  accent: accentProp,
  children,
  className,
}: TimelineProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  // A conditional item leaves a false or a null among the children: counted, it
  // would keep a line hanging below the last real item.
  const items = Children.toArray(children).filter(isValidElement);
  const lastIndex = items.length - 1;

  return (
    <Box role="list" aria-label={ariaLabel} className={className}>
      {items.map((item, index) => (
        <TimelineSlot
          key={item.key}
          first={index === 0}
          last={index === lastIndex}
          accent={accent}
        >
          {item}
        </TimelineSlot>
      ))}
    </Box>
  );
}
