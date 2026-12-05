import { createContext, use, useEffect, useSyncExternalStore } from "react";
import { reportListGesture } from "../../core/listGesture";
import type { ListHoldStore } from "./listHoldStore";

/** The nearest `ListHoldScope`'s store; React context crosses portals. */
export const ListHoldContext = createContext<ListHoldStore | undefined>(
  undefined,
);

export function useListHoldStore(): ListHoldStore | undefined {
  return use(ListHoldContext);
}

const subscribeNothing = (): (() => void) => () => {};
const returnFalse = (): boolean => false;
const noop = (): void => {};

export interface ListHold {
  held: boolean;
  /** applies the scope's pending changes now */
  flush: () => void;
}

/** The nearest `ListHoldScope`'s hold; outside one, never held. */
export function useListHold(): ListHold {
  const store = useListHoldStore();
  const held = useSyncExternalStore(
    store?.subscribe ?? subscribeNothing,
    store?.isHeld ?? returnFalse,
    returnFalse,
  );
  return { held, flush: store?.flush ?? noop };
}

/** For a custom overlay: holds the nearest scope while `active`. */
export function useHoldWhile(active: boolean): void {
  const store = useListHoldStore();
  useEffect(() => {
    if (!active || !store) return undefined;
    return store.holdOverlay();
  }, [active, store]);
}

/**
 * Returns the function that reports an app-specific gesture (a keyboard
 * shortcut, a custom pressable): it applies every mounted scope's pending
 * changes, as alouette's own pressables and inputs already do.
 */
export function useReportGesture(): () => void {
  return reportListGesture;
}
