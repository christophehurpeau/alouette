/**
 * The parser makes a cell per column of the header on every line of a table,
 * however short: a text of an ordinary size can ask for a hundred million.
 */
const maxTableCells = 20_000;

const blankLine = /^[\s>]*$/;
const delimiterLine = /^[\s:>|-]+$/;
/** Link and footnote definitions, which may be taken out of the text first. */
const removableLine = /^ {0,3}\[[^\n\]]+\]:|^(?: {4}|\t)/;

/**
 * Whether the tables of a text may hold too many cells to be parsed. Never less
 * than what the parser would make: a table ends at a blank line at the latest,
 * and has as many columns as its header has pipes, plus one.
 */
export const exceedsTableBudget = (text: string): boolean => {
  let cells = 0;
  let rows = 0;
  let columns = 0;
  /** The pipes of the lines the next one can be the delimiter of. */
  let headerPipes = 0;
  for (const line of text.split(/\r\n?|\n/)) {
    const isRemovable = removableLine.test(line);
    if (blankLine.test(line) && !isRemovable) {
      cells += rows * columns;
      rows = 0;
      columns = 0;
      headerPipes = 0;
      continue;
    }
    rows += 1;
    if (headerPipes > 0 && delimiterLine.test(line)) {
      columns = Math.max(columns, headerPipes + 1);
    }
    const pipes = line.split("|").length - 1;
    headerPipes = isRemovable ? Math.max(headerPipes, pipes) : pipes;
  }
  return cells + rows * columns > maxTableCells;
};
