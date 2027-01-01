/** Sizes of a column, in characters, from the plain text of all its cells. */
export interface ColumnMeasure {
  /** Its longest line, for its share of the width. */
  weight: number;
  /** Its longest word, which is better not cut. */
  longestWord: number;
}

const minWeight = 3;
const maxWeight = 40;

/** A cell can have more words than a call has arguments. */
const longestOf = (parts: readonly string[]): number => {
  let longest = 0;
  for (const { length } of parts) longest = Math.max(longest, length);
  return longest;
};

/**
 * Rows are separate flex rows, so a measured width cannot be shared between
 * them: the same sizes for every cell of a column keep them aligned. The weight
 * is capped, so that a column of prose does not squeeze the others, and has a
 * floor, so that an empty column is still one.
 */
export const measureColumns = (
  rows: readonly (readonly string[])[],
): ColumnMeasure[] => {
  const columnCount = rows[0]?.length ?? 0;
  return Array.from({ length: columnCount }, (_, column) => {
    const cells = rows.map((row) => row[column] ?? "");
    const longestLine = longestOf(cells.flatMap((cell) => cell.split("\n")));
    return {
      weight: Math.min(maxWeight, Math.max(minWeight, longestLine)),
      longestWord: longestOf(cells.flatMap((cell) => cell.split(/\s+/))),
    };
  });
};
