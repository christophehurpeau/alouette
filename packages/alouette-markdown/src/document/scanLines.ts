import { isLinkDefinition } from "./isLinkDefinition";

export interface ScannedLine {
  /** Where the line starts in the text. */
  from: number;
  /** Without its line break, nor the `\\r` of a Windows one. */
  text: string;
  /** In a fenced code block, its delimiters included. */
  isCode: boolean;
  /** Starts a block after a blank line: what is before cannot change anymore. */
  startsBlock: boolean;
  /** Gives the address of a label, or a footnote: it is not in the text. */
  isDefinition: boolean;
}

export interface ScannedText {
  lines: ScannedLine[];
  /** The last code block is not closed. */
  endsInCode: boolean;
}

interface ListMarker {
  indent: number;
  /** `-`, or `.` for any number followed by one. */
  type: string;
  canInterruptText: boolean;
  /** Where the text of the item is, which its other lines are indented to. */
  contentIndent: number;
}

/** What the next line can be a part of. */
type OpenBlock =
  | { type: "code"; marker: string }
  | { type: "list"; marker: ListMarker }
  | { type: "quote" }
  | { type: "text" };

/** A code block in a list or a quote, and the column it starts at. */
interface InnerFence {
  marker: string;
  column: number;
}

interface ScanState {
  block: OpenBlock | null;
  innerFence: InnerFence | null;
  /** The marker of the last fence not closed, in a block or not. */
  outerFence: string | null;
  isInFootnote: boolean;
  hasBlock: boolean;
  afterBlank: boolean;
}

const blankLine = /^\s*$/;
const fenceLine = /^ {0,3}(`{3,}|~{3,})/;
const closingFenceLine = /^ {0,3}(?:`+|~+)\s*$/;
const headingLine = /^ {0,3}#{1,6}(?:[\t ]|$)/;
const ruleLine = /^ {0,3}([*_-])(?:\s*\1){2,}\s*$/;
const quoteLine = /^ {0,3}>/;
const delimiterLine = /^[\s:|]*-[\s:|-]*$/;
const footnoteLine = /^ {0,3}\[\^[^\n\]]+\]:/;
const footnoteContent = /^(?: {4}|\t)/;
const containerMarkers = /^[\s>]*(?:(?:[*+-]|\d{1,9}[).])[\t ]+)*/;
/** What is being written after a list or a quote can still be a part of it. */
const undecidedLine = /^\s*(?:\d{1,9}[).]?$|\[)/;

const readListMarker = (line: string): ListMarker | null => {
  const match = /^(\s{0,8})([*+-]|\d{1,9}[).])(?:([\t ]+)|$)/.exec(line);
  if (match === null) return null;
  const [, indent = "", marker = "", space = " "] = match;
  return {
    indent: indent.length,
    type: marker.at(-1) ?? marker,
    canInterruptText: marker.length === 1 || Number.parseInt(marker, 10) === 1,
    contentIndent: indent.length + marker.length + space.length,
  };
};

const countSpaces = (line: string): number => line.search(/[^ ]|$/);

/** Whether a line ends the text above it, without a blank line between them. */
const interruptsText = (line: string, nextLine: string): boolean =>
  fenceLine.test(line) ||
  headingLine.test(line) ||
  ruleLine.test(line) ||
  quoteLine.test(line) ||
  readListMarker(line)?.canInterruptText === true ||
  (line.includes("|") && delimiterLine.test(nextLine));

/** The block a line opens, `null` for one that is a single line. */
const openBlock = (line: string): OpenBlock | null => {
  const marker = fenceLine.exec(line)?.[1];
  if (marker !== undefined) return { type: "code", marker };
  if (headingLine.test(line) || ruleLine.test(line)) return null;
  if (quoteLine.test(line)) return { type: "quote" };
  const listMarker = readListMarker(line);
  return listMarker === null
    ? { type: "text" }
    : { type: "list", marker: listMarker };
};

/** The block a line is a part of when it is in the open one, or `null`. */
const continueBlock = (
  block: OpenBlock | null,
  line: string,
  { nextLine, afterBlank }: { nextLine: string; afterBlank: boolean },
): OpenBlock | null => {
  switch (block?.type) {
    case "quote":
      return quoteLine.test(line) ? block : null;
    case "text":
      return afterBlank || interruptsText(line, nextLine) ? null : block;
    case "list": {
      const marker = readListMarker(line);
      if (marker?.indent === block.marker.indent) {
        return marker.type === block.marker.type
          ? { type: "list", marker }
          : null;
      }
      const isInItem = countSpaces(line) >= block.marker.contentIndent;
      const isLazy = !afterBlank && !interruptsText(line, nextLine);
      return isInItem || isLazy ? block : null;
    }
    case "code":
    case undefined:
    default:
      return null;
  }
};

const closesFence = (line: string, marker: string): boolean =>
  line.includes(marker) && closingFenceLine.test(line);

/** The fence open after a line of a list or a quote, for what it is one in. */
const scanInnerFence = (
  fence: InnerFence | null,
  line: string,
  afterBlank: boolean,
): InnerFence | null => {
  if (fence !== null) {
    const content = line.replace(/^[\s>]*/, "");
    const isOutside =
      line.length - content.length < fence.column &&
      (afterBlank || readListMarker(content) !== null);
    if (!isOutside) return closesFence(content, fence.marker) ? null : fence;
  }
  const before = containerMarkers.exec(line)?.[0] ?? "";
  const marker = fenceLine.exec(line.slice(before.length))?.[1];
  return marker === undefined ? null : { marker, column: before.length };
};

/**
 * The lines of a text, as the parser groups them in blocks: it follows the same
 * rules, and has to change with them. When in doubt a line starts no block: two
 * blocks parsed together render the same, a block cut in two does not.
 */
export const scanLines = (text: string): ScannedText => {
  const texts = text.split("\n").map((line) => line.replace(/\r$/, ""));
  const lines: ScannedLine[] = [];
  const state: ScanState = {
    block: null,
    innerFence: null,
    outerFence: null,
    isInFootnote: false,
    hasBlock: false,
    afterBlank: false,
  };

  /** The parser looks for them first, with a simpler idea of what a code is. */
  const isDefinition = (line: string): boolean => {
    const marker = fenceLine.exec(line)?.[1];
    if (state.outerFence !== null) {
      const isClosed =
        marker?.startsWith(state.outerFence) === true &&
        closingFenceLine.test(line);
      if (isClosed) state.outerFence = null;
      return false;
    }
    if (marker !== undefined) state.outerFence = marker;
    if (state.isInFootnote && footnoteContent.test(line)) return true;
    state.isInFootnote = footnoteLine.test(line);
    return isLinkDefinition(line);
  };

  /** Whether the line starts a block that nothing above can hold. */
  const readBlockLine = (line: string, nextLine: string | undefined) => {
    const isUndecided =
      nextLine === undefined &&
      (state.block?.type === "list" || state.block?.type === "quote") &&
      undecidedLine.test(line);
    const continued = isUndecided
      ? state.block
      : continueBlock(state.block, line, {
          nextLine: nextLine ?? "",
          afterBlank: state.afterBlank,
        });
    const wasInCode = state.innerFence !== null && continued !== null;
    state.block = continued ?? openBlock(line);
    state.innerFence =
      state.block?.type === "list" || state.block?.type === "quote"
        ? scanInnerFence(
            wasInCode ? state.innerFence : null,
            line,
            state.afterBlank,
          )
        : null;
    return {
      isCode:
        wasInCode || state.innerFence !== null || state.block?.type === "code",
      startsBlock: state.afterBlank && continued === null,
    };
  };

  let from = 0;
  for (const [index, line] of texts.entries()) {
    const isCutRisky = state.outerFence !== null;
    const scanned: ScannedLine = {
      from,
      text: line,
      isCode: false,
      startsBlock: false,
      isDefinition: isDefinition(line),
    };
    if (scanned.isDefinition) {
      // as if it was not there
    } else if (state.block?.type === "code") {
      scanned.isCode = true;
      if (closesFence(line, state.block.marker)) state.block = null;
      state.afterBlank = false;
    } else if (blankLine.test(line)) {
      scanned.isCode = state.innerFence !== null;
      state.afterBlank = state.hasBlock;
    } else {
      const { isCode, startsBlock } = readBlockLine(line, texts[index + 1]);
      scanned.isCode = isCode;
      // what follows is read in another way without the fence
      scanned.startsBlock = startsBlock && !isCutRisky;
      state.hasBlock = true;
      state.afterBlank = false;
    }
    lines.push(scanned);
    from = text.indexOf("\n", from) + 1;
  }

  return {
    lines,
    endsInCode: state.block?.type === "code" || state.innerFence !== null,
  };
};
