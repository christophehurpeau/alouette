import type { ReactNode } from "react";
import { useState } from "react";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { tv } from "../../core/tv";
import type { HeldEntry } from "./holdList";

export interface HeldListItemProps {
  /**
   * The entry `useHeldList` gave for this row, passed whole: its status says
   * whether the row is drawn as live, arriving, gone or leaving.
   */
  entry: HeldEntry<unknown>;
  children: ReactNode;
  className?: string;
}

const heldListItemVariants = tv({
  slots: {
    // The web FLIP transitions its inline transform back to zero.
    root: "relative web:transition-transform web:duration-fast",
    // On top of the row, never in its flow: the highlight moves nothing.
    ring: "pointer-events-none absolute inset-0 rounded-sm border-2 border-accent opacity-0 animate-highlight",
  },
  variants: {
    appearance: {
      live: "",
      ghost: { root: "opacity-40" },
      leaving: { root: "animate-fade-out" },
    },
  },
});

export interface HeldListItemState {
  /** a ghost or a leaving row: dimmed, not pressable, hidden from assistive tech */
  inert: boolean;
  /** the arrival ring is rendered */
  highlighted: boolean;
  rootClassName: string;
  ringClassName: string;
}

export function useHeldListItemState({
  entry,
  className,
}: Omit<HeldListItemProps, "children">): HeldListItemState {
  const reducedMotion = useReducedMotion();
  // Latched at mount: the ring plays once, on the render that brought the row.
  // oxlint-disable-next-line react/hook-use-state -- latched, never set
  const [arrived] = useState(entry.status === "added");
  // A ghost removed by an apply is already dimmed: fading it from full
  // opacity would flash it first.
  const [wasGhost, setWasGhost] = useState(entry.status === "gone");
  if (entry.status === "gone" && !wasGhost) setWasGhost(true);

  const appearance = ((): "ghost" | "leaving" | "live" => {
    if (entry.status === "gone") return "ghost";
    if (entry.status !== "leaving") return "live";
    return wasGhost || reducedMotion ? "ghost" : "leaving";
  })();
  const styles = heldListItemVariants({ appearance });
  return {
    inert: entry.status === "gone" || entry.status === "leaving",
    highlighted: arrived && !reducedMotion,
    rootClassName: styles.root({ className }),
    ringClassName: styles.ring(),
  };
}
