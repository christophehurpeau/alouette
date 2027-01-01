import { scanLines } from "./scanLines";

const pendingMarkerLine =
  /(?:^|\n)[\t >]*(?:-{1,2}|\*{1,2}|_{1,2}|=+|#{1,6}|`{1,2}|~{1,2}|\+|\d{1,9}[).]?|>)[\t ]*$/;
const pendingTask = /((?:^|\n)[\t >]*(?:[*+-]|\d{1,9}[).])[\t ]+)\[[ x]?\]?$/i;
const pendingAlert = /(?:^|\n)[\t ]*>[\t ]*\[(?:!(?:[a-z]+\]?)?)?$/i;

const pipeLine = /^\s*\|/;
const partialDelimiter = /^[\s:|-]*$/;

const countCells = (line: string): number =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/).length;

/** The header alone is a paragraph of pipes until its delimiter is complete. */
const settleTable = (text: string): string => {
  const start = text.replace(/\n$/, "").lastIndexOf("\n\n") + 1;
  const lines = text.slice(start).split("\n");
  const headerAt = lines.findIndex((line) => pipeLine.test(line));
  const header = lines[headerAt];
  if (header === undefined) return text;

  const before = text.slice(0, start) + lines.slice(0, headerAt).join("\n");
  const after = lines.slice(headerAt + 1);
  if (after.length === 0) return before;
  const [delimiter = ""] = after;
  if (after.length > 1 || !partialDelimiter.test(delimiter)) return text;
  const separator = headerAt === 0 ? "" : "\n";
  return `${before}${separator}${header}\n|${" --- |".repeat(countCells(header))}`;
};

const inlineToken = /`+|\*{1,3}|~~|\\[\s\S]|!?\[|\]\([^\s)]{0,2000}\)|\]/g;
const lineStartsBlock = /^[\t >]*(?:[*+-]|\d{1,9}[).]|#{1,6})[\t ]|^\s*$/;

const findLastSentence = (text: string): number => {
  let lineAt = text.lastIndexOf("\n") + 1;
  // a search from before the start would find the first character again
  while (lineAt > 1 && !lineStartsBlock.test(text.slice(lineAt))) {
    lineAt = text.lastIndexOf("\n", lineAt - 2) + 1;
  }
  return lineAt;
};

const isOpening = (before: string, after: string): boolean =>
  /[^\p{L}\p{N}]/u.test(before) && !/\s/.test(after);

/** More than anyone means to nest: what is left is not worth drawing early. */
const maxOpenMarkers = 20;

interface InlineScan {
  /** The markers to close, the last opened at the end. */
  open: string[];
  code: string | null;
  linkAt: number | null;
  /** Where the markers that nothing follows start. */
  textEnd: number;
}

const scanInline = (sentence: string): InlineScan => {
  const open: string[] = [];
  let code: string | null = null;
  let linkAt: number | null = null;
  let textEnd = 0;
  let trailingFrom: number | null = null;

  for (const { 0: token, index } of sentence.matchAll(inlineToken)) {
    const end = index + token.length;
    const before = sentence[index - 1] ?? " ";
    const after = sentence[end];
    const isMarker = token.startsWith("*") || token === "~~";
    // the first marker of a pair, or half of the closing one
    const isPending = code === null && isMarker && open.at(-1) !== token;
    if (!isPending) trailingFrom = null;
    else if (trailingFrom === null || textEnd !== index) trailingFrom = index;
    textEnd = end;

    if (code !== null) {
      if (token === code) code = null;
    } else if (token.startsWith("`")) {
      code = token;
    } else if (token.endsWith("[")) {
      linkAt ??= index;
    } else if (token.startsWith("]")) {
      // `](` waits for the end of its address, a last `]` for what follows
      if (token.length > 1 || (after !== undefined && after !== "(")) {
        linkAt = null;
      }
    } else if (isMarker) {
      if (open.at(-1) === token) open.pop();
      else if (isOpening(before, after ?? " ")) open.push(token);
    }
  }

  return {
    open,
    code,
    linkAt,
    textEnd:
      trailingFrom !== null && textEnd === sentence.length
        ? trailingFrom
        : sentence.length,
  };
};

const settleInline = (text: string): string => {
  const sentenceAt = findLastSentence(text);
  const whole = text.slice(sentenceAt);
  const sentence = whole.slice(0, scanInline(whole).textEnd);
  const { open, code, linkAt } = scanInline(sentence);

  let settled = sentence;
  if (code !== null) {
    settled = settled.endsWith(code)
      ? settled.slice(0, -code.length)
      : settled + code;
  } else if (linkAt !== null) {
    const label = settled
      .slice(linkAt)
      .replace(/^!?\[/, "")
      .replace(/\](?:\([^)]*)?$/, "");
    settled = settled.slice(0, linkAt) + label;
  }
  const closing =
    open.length > maxOpenMarkers ? "" : open.toReversed().join("");
  return text.slice(0, sentenceAt) + settled.trimEnd() + closing;
};

/** A longer block shows its markers as they come, rather than slow the page. */
const maxSettledLength = 20_000;

/**
 * Makes the block being written render as what it is about to be, so that
 * nothing appears as raw markers for the time of a few words.
 */
export const settleMarkdown = (tail: string): string => {
  if (scanLines(tail).endsInCode) {
    // the closing fence arrives one character at a time
    return tail.replace(/\n[\t ]*(?:`{1,2}|~{1,2})$/, "");
  }
  if (tail.length > maxSettledLength) return tail;
  const withoutMarker = tail
    .replace(pendingTask, "$1")
    .replace(pendingAlert, "")
    .replace(pendingMarkerLine, "");
  const withTable = settleTable(withoutMarker);
  return withTable === withoutMarker ? settleInline(withTable) : withTable;
};
