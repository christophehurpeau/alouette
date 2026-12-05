import { onListGesture } from "../../core/listGesture";
import type { PendingChanges } from "./holdList";

export const listHoldTimingsMs = {
  /** a hold ends this long after its last source ends */
  release: 400,
  /** presses are swallowed this long after rows moved on screen */
  settle: 400,
  /** after a gesture, changes apply live this long, even while held */
  afterGesture: 2500,
} as const;

export type HoldSource = "focus" | "pointer" | "touch";

export interface PendingSummary {
  /** added + removed + moved, across every list of the scope */
  count: number;
  urgent: number;
}

export interface ListHoldStore {
  subscribe: (listener: () => void) => () => void;
  /** a hold source is active, or ended less than `release` ago */
  isHeld: () => boolean;
  /** held and outside the after-gesture window: lists keep what they show */
  isHoldingLists: () => boolean;
  getGeneration: () => number;
  getSummary: () => PendingSummary;
  isSettling: () => boolean;
  setSource: (source: HoldSource, active: boolean) => void;
  /** holds until the returned release is called */
  holdOverlay: () => () => void;
  flush: () => void;
  reportMove: () => void;
  setPending: (list: string, pending: PendingChanges) => void;
  removePending: (list: string) => void;
  registerItem: (measure: () => void) => () => void;
  measureItems: () => void;
  /** the scope's host node, which rows measure their position against */
  setNode: (node: unknown) => void;
  getNode: () => unknown;
  /** starts reacting to gestures; returns the teardown */
  connect: () => () => void;
}

const noSummary: PendingSummary = { count: 0, urgent: 0 };

export function createListHoldStore(): ListHoldStore {
  const listeners = new Set<() => void>();
  const sources = new Set<HoldSource>();
  const pendingByList = new Map<string, PendingChanges>();
  const items = new Set<() => void>();
  let node: unknown = null;
  let overlays = 0;
  let held = false;
  let afterGesture = false;
  let settling = false;
  let generation = 0;
  let summary = noSummary;
  let releaseTimer: ReturnType<typeof setTimeout> | undefined;
  let afterGestureTimer: ReturnType<typeof setTimeout> | undefined;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  const emit = (): void => {
    for (const listener of listeners) listener();
  };

  const flush = (): void => {
    generation++;
    emit();
  };

  const release = (): void => {
    releaseTimer = undefined;
    held = false;
    flush();
  };

  const updateHeld = (): void => {
    if (sources.size > 0 || overlays > 0) {
      clearTimeout(releaseTimer);
      releaseTimer = undefined;
      if (!held) {
        held = true;
        emit();
      }
    } else if (held && releaseTimer === undefined) {
      releaseTimer = setTimeout(release, listHoldTimingsMs.release);
    }
  };

  const onGesture = (): void => {
    afterGesture = true;
    clearTimeout(afterGestureTimer);
    afterGestureTimer = setTimeout(() => {
      afterGesture = false;
      emit();
    }, listHoldTimingsMs.afterGesture);
    flush();
  };

  const updateSummary = (): void => {
    let count = 0;
    let urgent = 0;
    for (const pending of pendingByList.values()) {
      count += pending.added + pending.removed + pending.moved;
      urgent += pending.urgent;
    }
    if (count === summary.count && urgent === summary.urgent) return;
    summary = count === 0 && urgent === 0 ? noSummary : { count, urgent };
    emit();
  };

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    isHeld: () => held,
    isHoldingLists: () => held && !afterGesture,
    getGeneration: () => generation,
    getSummary: () => summary,
    isSettling: () => settling,
    setSource: (source, active) => {
      if (active) sources.add(source);
      else sources.delete(source);
      updateHeld();
    },
    holdOverlay: () => {
      overlays++;
      updateHeld();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        overlays--;
        updateHeld();
      };
    },
    flush,
    reportMove: () => {
      settling = true;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        settling = false;
      }, listHoldTimingsMs.settle);
    },
    setPending: (list, pending) => {
      pendingByList.set(list, pending);
      updateSummary();
    },
    removePending: (list) => {
      pendingByList.delete(list);
      updateSummary();
    },
    registerItem: (measure) => {
      items.add(measure);
      return () => {
        items.delete(measure);
      };
    },
    measureItems: () => {
      for (const measure of items) measure();
    },
    setNode: (next) => {
      node = next;
    },
    getNode: () => node,
    connect: () => {
      const disconnect = onListGesture(onGesture);
      return () => {
        disconnect();
        if (releaseTimer !== undefined) held = false;
        clearTimeout(releaseTimer);
        clearTimeout(afterGestureTimer);
        clearTimeout(settleTimer);
        releaseTimer = undefined;
        afterGesture = false;
        settling = false;
      };
    },
  };
}
