/** The same list when there is nothing to move. */
export function moveItem<Item>(
  items: readonly Item[],
  from: number,
  to: number,
): readonly Item[] {
  if (from === to || !(from in items) || !(to in items)) return items;
  // Neither `with` nor `toSpliced`, which Hermes may not have.
  const moved = [...items];
  moved.splice(to, 0, ...moved.splice(from, 1));
  return moved;
}

/** What takes the focus of a removed item: the next one, else the previous. */
export function getNeighborIndex(
  count: number,
  index: number,
): number | undefined {
  if (index + 1 < count) return index + 1;
  return index > 0 ? index - 1 : undefined;
}
