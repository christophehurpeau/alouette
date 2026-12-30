import { createContext, use } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";

export interface TimelineItemContextValue {
  /** No connector comes from above the first marker. */
  first: boolean;
  /** No connector leaves the last marker. */
  last: boolean;
  /** Accent of the markers that set none. */
  accent: AccentOrNeutral;
}

const TimelineItemContext = createContext<TimelineItemContextValue | undefined>(
  undefined,
);

export const TimelineItemContextProvider = TimelineItemContext.Provider;

export function useTimelineItemContext(): TimelineItemContextValue {
  const context = use(TimelineItemContext);
  if (!context) {
    throw new Error("TimelineItem must be rendered inside Timeline.");
  }
  return context;
}
