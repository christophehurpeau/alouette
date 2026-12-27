import { type RefObject, createContext } from "react";

/**
 * The chip deselected by the commit under way, for the item the same commit
 * selects to start from, shared by the items of a segmented bar. Unset once the
 * commit is over: a selection made later has no chip to start from.
 */
export type LeavingChipRef = RefObject<HTMLElement | undefined>;

export const LeavingChipContext = createContext<LeavingChipRef | undefined>(
  undefined,
);
