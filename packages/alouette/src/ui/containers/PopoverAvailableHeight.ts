import { createContext, use } from "react";

/**
 * The height the open popover's content may take before it runs off the
 * screen: from the anchor to the viewport edge on the side it opens on
 * (anchored web, never under 200px: closer to the edge, the panel runs past
 * it and the page scrolls), or the overlay's height inside the safe area
 * (native). Undefined when nothing bounds it.
 *
 * Published rather than applied by `Popover` itself: only the content knows
 * which part of it scrolls — a menu keeps its header in place, an autocomplete
 * its input.
 */
export const PopoverAvailableHeightContext = createContext<number | undefined>(
  undefined,
);

export const usePopoverAvailableHeight = (): number | undefined =>
  use(PopoverAvailableHeightContext);
