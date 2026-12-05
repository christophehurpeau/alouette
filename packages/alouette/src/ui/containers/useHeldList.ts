import {
  useEffect,
  useId,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { useListHoldStore } from "./ListHoldContext";
import {
  type HeldEntry,
  applyList,
  holdList,
  noPendingChanges,
} from "./holdList";

export interface UseHeldListParams<T> {
  items: readonly T[];
  keyOf: (item: T) => string;
  /** the group or bucket a row is shown in; held with the order */
  placementOf?: (item: T) => string;
  /** counts the pending row in the notice's `urgent` part */
  isUrgent?: (item: T) => boolean;
}

interface HeldListState<T> {
  shown: readonly HeldEntry<T>[];
  /** the items of the last apply */
  items: readonly T[];
  /** the scope's apply generation of the last apply */
  generation: number;
}

const subscribeNothing = (): (() => void) => () => {};
const returnFalse = (): boolean => false;
const returnZero = (): number => 0;

function haveSameItems<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

function dropLeaving<T>(entries: readonly HeldEntry<T>[]): HeldEntry<T>[] {
  return entries.filter((entry) => entry.status !== "leaving");
}

/**
 * The rows a list fed in real time shows. Inside a held `ListHoldScope` they
 * keep their order, membership and placement (see `holdList`), and the
 * pending changes are reported to the scope's notice; they are applied when
 * the scope is released, its notice pressed or a gesture made. Render each
 * entry in a `HeldListItem`, keyed by `entry.key`.
 *
 * Outside a scope, a passthrough: every render is an apply.
 */
export function useHeldList<T>({
  items,
  keyOf,
  placementOf,
  isUrgent,
}: UseHeldListParams<T>): readonly HeldEntry<T>[] {
  const store = useListHoldStore();
  const reducedMotion = useReducedMotion();
  const subscribe = store?.subscribe ?? subscribeNothing;
  const holding = useSyncExternalStore(
    subscribe,
    store?.isHoldingLists ?? returnFalse,
    returnFalse,
  );
  const generation = useSyncExternalStore(
    subscribe,
    store?.getGeneration ?? returnZero,
    returnZero,
  );

  const [state, setState] = useState<HeldListState<T>>(() => ({
    // The first render is not an arrival: nothing is highlighted.
    shown: applyList({ shown: [], incoming: items, keyOf, placementOf }).map(
      (entry) => ({ ...entry, status: "live" }),
    ),
    items,
    generation,
  }));

  // State derived from props, set during render (not in an effect) so that
  // an apply never shows a frame of the previous rows.
  let current = state;
  if (
    generation !== state.generation ||
    (!holding && !haveSameItems(state.items, items))
  ) {
    const applied = applyList({
      shown: state.shown,
      incoming: items,
      keyOf,
      placementOf,
    });
    current = {
      shown: reducedMotion ? dropLeaving(applied) : applied,
      items,
      generation,
    };
    setState(current);
  }

  const held = holding
    ? holdList({
        shown: current.shown,
        incoming: items,
        keyOf,
        placementOf,
        isUrgent,
      })
    : undefined;
  const pending = held?.pending ?? noPendingChanges;

  const listId = useId();
  const { added, removed, moved, urgent } = pending;
  useEffect(() => {
    store?.setPending(listId, { added, removed, moved, urgent });
  }, [store, listId, added, removed, moved, urgent]);
  useEffect(
    () => () => {
      store?.removePending(listId);
    },
    [store, listId],
  );

  // A row can move without its own HeldListItem rendering (one above it
  // grew): every commit of the list measures every row of the scope.
  useLayoutEffect(() => {
    store?.measureItems();
  });

  const leavingKeys = current.shown
    .filter((entry) => entry.status === "leaving")
    .map((entry) => entry.key)
    .join("\n");
  useEffect(() => {
    if (leavingKeys === "") return undefined;
    const timer = setTimeout(() => {
      setState((previous) => ({
        ...previous,
        shown: dropLeaving(previous.shown),
      }));
    }, animationDurationsMs.fade);
    return () => {
      clearTimeout(timer);
    };
  }, [leavingKeys]);

  return held?.entries ?? current.shown;
}
