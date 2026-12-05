/**
 * Pure diffing behind `useHeldList`: what a list fed in real time shows while
 * it is held, and what it shows once its pending changes are applied. No
 * React here, so the rules can be tested on their own.
 */

export interface HeldEntry<T> {
  key: string;
  /** latest value; the last one seen for a ghost */
  item: T;
  /** the placement as shown, held while the scope is held */
  placement: string | undefined;
  /**
   * - `live`: shown, present upstream;
   * - `gone`: removed upstream while held, kept in place as a ghost;
   * - `added`: brought in by the last apply (highlighted once);
   * - `leaving`: removed by the last apply, fading out before it is dropped.
   */
  status: "live" | "gone" | "added" | "leaving";
}

export interface PendingChanges {
  added: number;
  removed: number;
  /** minimal number of rows to move (complement of the longest increasing subsequence), plus placement changes */
  moved: number;
  urgent: number;
}

export interface HoldListParams<T> {
  shown: readonly HeldEntry<T>[];
  incoming: readonly T[];
  keyOf: (item: T) => string;
  placementOf?: (item: T) => string;
  isUrgent?: (item: T) => boolean;
}

export const noPendingChanges: PendingChanges = {
  added: 0,
  removed: 0,
  moved: 0,
  urgent: 0,
};

/**
 * Indexes (into `sequence`) of one longest strictly increasing subsequence,
 * in O(n log n).
 */
function longestIncreasingSubsequence(
  sequence: readonly number[],
): Set<number> {
  // tails[length - 1] = index in `sequence` of the smallest tail of an
  // increasing subsequence of that length.
  const tails: number[] = [];
  const previous: number[] = Array.from({ length: sequence.length }, () => -1);
  sequence.forEach((value, index) => {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (sequence[tails[middle]!]! < value) low = middle + 1;
      else high = middle;
    }
    if (low > 0) previous[index] = tails[low - 1]!;
    tails[low] = index;
  });
  const result = new Set<number>();
  let index = tails.length > 0 ? tails.at(-1)! : -1;
  while (index !== -1) {
    result.add(index);
    index = previous[index]!;
  }
  return result;
}

/**
 * What a held list shows: the shown order, membership and placement, with
 * each present row's latest content. A row removed upstream stays as a `gone`
 * ghost; a row added upstream is not shown. Both, and every row that would
 * move, are counted in `pending`.
 */
export function holdList<T>({
  shown,
  incoming,
  keyOf,
  placementOf,
  isUrgent,
}: HoldListParams<T>): { entries: HeldEntry<T>[]; pending: PendingChanges } {
  const incomingByKey = new Map<string, { item: T; index: number }>();
  incoming.forEach((item, index) => {
    incomingByKey.set(keyOf(item), { item, index });
  });

  // A `leaving` row was already dropped upstream by the last apply: it is
  // neither shown as present nor counted.
  const shownKeys = new Set<string>();
  for (const entry of shown) {
    if (entry.status !== "leaving") shownKeys.add(entry.key);
  }

  let removed = 0;
  let urgent = 0;
  const countUrgent = (item: T): void => {
    if (isUrgent?.(item)) urgent++;
  };

  const entries: HeldEntry<T>[] = [];
  // Common rows in shown order, with their index upstream.
  const common: { key: string; item: T; incomingIndex: number }[] = [];
  const placementChanged = new Set<string>();

  for (const entry of shown) {
    if (entry.status === "leaving") {
      entries.push(entry);
      continue;
    }
    const next = incomingByKey.get(entry.key);
    if (next === undefined) {
      removed++;
      entries.push({ ...entry, status: "gone" });
      continue;
    }
    common.push({ key: entry.key, item: next.item, incomingIndex: next.index });
    if (placementOf && placementOf(next.item) !== entry.placement) {
      placementChanged.add(entry.key);
    }
    entries.push({
      key: entry.key,
      item: next.item,
      placement: entry.placement,
      status: entry.status === "added" ? "added" : "live",
    });
  }

  let added = 0;
  for (const item of incoming) {
    if (!shownKeys.has(keyOf(item))) {
      added++;
      countUrgent(item);
    }
  }

  // A row that changes placement usually changes order too: it counts once.
  const inOrder = longestIncreasingSubsequence(
    common.map((row) => row.incomingIndex),
  );
  let moved = 0;
  common.forEach((row, index) => {
    if (!inOrder.has(index) || placementChanged.has(row.key)) {
      moved++;
      countUrgent(row.item);
    }
  });

  return { entries, pending: { added, removed, moved, urgent } };
}

/**
 * What a list shows once applied: the upstream order and placements. A row
 * new relative to `shown` is `added`; a shown row gone upstream (a ghost
 * included) is kept as `leaving` at its previous position, so it fades out
 * where it stood instead of jumping to the end.
 */
export function applyList<T>({
  shown,
  incoming,
  keyOf,
  placementOf,
}: HoldListParams<T>): HeldEntry<T>[] {
  const shownByKey = new Map<string, HeldEntry<T>>();
  for (const entry of shown) shownByKey.set(entry.key, entry);
  const incomingKeys = new Set(incoming.map((item) => keyOf(item)));

  // Removed rows, grouped under the next row that stays (the
  // react-transition-group merge, as in PresenceList).
  const leavingBefore = new Map<string, HeldEntry<T>[]>();
  let pendingLeaving: HeldEntry<T>[] = [];
  for (const entry of shown) {
    if (incomingKeys.has(entry.key)) {
      if (pendingLeaving.length > 0) {
        leavingBefore.set(entry.key, pendingLeaving);
        pendingLeaving = [];
      }
    } else {
      pendingLeaving.push({ ...entry, status: "leaving" });
    }
  }

  const entries: HeldEntry<T>[] = [];
  for (const item of incoming) {
    const key = keyOf(item);
    const before = leavingBefore.get(key);
    if (before) entries.push(...before);
    const previous = shownByKey.get(key);
    entries.push({
      key,
      item,
      placement: placementOf?.(item),
      status:
        previous === undefined || previous.status === "leaving"
          ? "added"
          : "live",
    });
  }
  entries.push(...pendingLeaving);
  return entries;
}
