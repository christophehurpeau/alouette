type BlockKind = "list" | "other" | "quote";

interface Fence {
  marker: string;
  /** In a list or a quote, where its closing line is indented or quoted. */
  nested: boolean;
}

export interface ScannedLine {
  /** Where the line starts in the text. */
  from: number;
  /** Without its line break. */
  text: string;
  /** In a fenced code block, its delimiters included. */
  isCode: boolean;
  /** Starts a block after a blank line: what is before cannot change anymore. */
  startsBlock: boolean;
}

export interface ScannedText {
  lines: ScannedLine[];
  /** The last code block is not closed. */
  endsInCode: boolean;
}

const blankLine = /^\s*$/;
const fenceLine = /^(\s*)(`{3,}|~{3,})/;
const listLine = /^\s{0,8}(?:[*+-]|\d{1,9}[).])(?:[\t ]|$)/;
const quoteLine = /^ {0,3}>/;
const indentedLine = /^(?: {2}|\t)/;
const itemMarkers = /^\s*(?:(?:[*+-]|\d{1,9}[).])\s+)*/;

const kindOfLine = (line: string, current: BlockKind | null): BlockKind => {
  if (listLine.test(line)) return "list";
  if (quoteLine.test(line)) return "quote";
  // a lazy continuation, or the content of an item
  return current ?? "other";
};

const continuesBlock = (kind: BlockKind | null, line: string): boolean => {
  if (kind === "list") return listLine.test(line) || indentedLine.test(line);
  if (kind === "quote") return quoteLine.test(line);
  return false;
};

const openedFence = (line: string, kind: BlockKind): Fence | null => {
  const nested = kind !== "other";
  const content = nested
    ? line.replace(/^[\s>]*/, "").replace(itemMarkers, "")
    : line;
  const match = fenceLine.exec(content);
  if (!match) return null;
  const [, indent = "", marker = ""] = match;
  if (!nested && indent.length > 3) return null;
  return { marker, nested };
};

const closesFence = (line: string, { marker, nested }: Fence): boolean => {
  const content = nested ? line.replace(/^[\s>]*/, "") : line;
  return content.includes(marker) && /^ {0,3}(?:`+|~+)\s*$/.test(content);
};

/**
 * The lines of a text, as the parser groups them in blocks. When in doubt a line
 * starts no block: two blocks parsed together render the same, a block cut in
 * two does not.
 */
export const scanLines = (text: string): ScannedText => {
  const lines: ScannedLine[] = [];
  let kind: BlockKind | null = null;
  let fence: Fence | null = null;
  let afterBlank = false;
  let from = 0;

  for (const line of text.split("\n")) {
    const wasInCode = fence !== null;
    let startsBlock = false;

    if (fence !== null) {
      if (closesFence(line, fence)) fence = null;
      afterBlank = false;
    } else if (blankLine.test(line)) {
      afterBlank = kind !== null;
    } else {
      startsBlock = afterBlank && !continuesBlock(kind, line);
      kind = kindOfLine(line, startsBlock ? null : kind);
      fence = openedFence(line, kind);
      afterBlank = false;
    }

    const isCode = wasInCode || fence !== null;
    lines.push({ from, text: line, isCode, startsBlock });
    from += line.length + 1;
  }

  return { lines, endsInCode: fence !== null };
};
