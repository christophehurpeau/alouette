/** A visible row of a tree, in the order the rows are read from top to bottom. */
export interface TreeRow {
  /** 1 at the root. */
  level: number;
  /** `undefined` on a row without children. */
  expanded: boolean | undefined;
  disabled: boolean;
}

export type TreeStep =
  | { type: "focus"; index: number }
  | { type: "toggle"; index: number };

function findEnabled(
  rows: readonly TreeRow[],
  from: number,
  direction: -1 | 1,
): number | undefined {
  for (
    let index = from;
    index >= 0 && index < rows.length;
    index += direction
  ) {
    if (rows[index]?.disabled === false) return index;
  }
  return undefined;
}

function findParent(
  rows: readonly TreeRow[],
  current: number,
): number | undefined {
  let level = rows[current]?.level ?? 0;
  for (let index = current - 1; index >= 0; index -= 1) {
    const row = rows[index];
    if (row && row.level < level) {
      if (!row.disabled) return index;
      // A disabled parent cannot take the focus: its own parent does.
      level = row.level;
    }
  }
  return undefined;
}

function findFirstChild(
  rows: readonly TreeRow[],
  current: number,
): number | undefined {
  const level = rows[current]?.level ?? 0;
  for (let index = current + 1; index < rows.length; index += 1) {
    const row = rows[index];
    if (!row || row.level <= level) return undefined;
    if (row.level === level + 1 && !row.disabled) return index;
  }
  return undefined;
}

function focusStep(index: number | undefined): TreeStep | undefined {
  return index === undefined ? undefined : { type: "focus", index };
}

const treeKeys = new Set([
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "End",
  "Home",
]);

/** A key the tree handles, which must not scroll the page. */
export function isTreeKey(key: string): boolean {
  return treeKeys.has(key);
}

/**
 * What a key does from the row at `current`, per the WAI-ARIA tree pattern:
 * nothing at the ends (the focus does not wrap), and disabled rows are
 * skipped.
 */
export function resolveTreeStep(
  rows: readonly TreeRow[],
  current: number,
  key: string,
): TreeStep | undefined {
  const row = rows[current];
  if (!row) return undefined;
  switch (key) {
    case "ArrowDown":
      return focusStep(findEnabled(rows, current + 1, 1));
    case "ArrowUp":
      return focusStep(findEnabled(rows, current - 1, -1));
    case "Home":
      return focusStep(findEnabled(rows, 0, 1));
    case "End":
      return focusStep(findEnabled(rows, rows.length - 1, -1));
    case "ArrowRight":
      if (row.expanded === undefined) return undefined;
      return row.expanded
        ? focusStep(findFirstChild(rows, current))
        : { type: "toggle", index: current };
    case "ArrowLeft":
      return row.expanded === true
        ? { type: "toggle", index: current }
        : focusStep(findParent(rows, current));
    default:
      return undefined;
  }
}

export interface TreeSiblingPosition {
  /** 1-based, as `aria-posinset`. */
  position: number;
  setSize: number;
}

/** Each visible row's place among the children of its own parent. */
export function resolveSiblingPositions(
  levels: readonly number[],
): TreeSiblingPosition[] {
  // The sibling sets open at the current row, one per level.
  const openSets: { size: number }[] = [];
  const places = levels.map((level) => {
    openSets.length = Math.min(openSets.length, level + 1);
    const siblings = openSets[level] ?? { size: 0 };
    openSets[level] = siblings;
    siblings.size += 1;
    return { position: siblings.size, siblings };
  });
  return places.map(({ position, siblings }) => ({
    position,
    setSize: siblings.size,
  }));
}
