import type { ScannedLine } from "./scanLines";
import { scanLines } from "./scanLines";

const pendingMarkerLine =
  /(?:^|\n)[\t >]*(?:-{1,2}|\*{1,3}|_{1,3}|=+|#{1,6}|`{1,2}|~{1,2}|\+|\d{1,9}[).]|>)[\t ]*$/;
/** A number alone is an item when it follows one. Otherwise it is an answer. */
const pendingNumber = /((?:^|\n)[\t >]*\d{1,9}[).][\t ][^\n]*\n\s*)\d{1,9}$/;
const pendingTask =
  /((?:^|\n)[\t >]*(?:[*+-]|\d{1,9}[).])[\t ]+)\[[ x]?\]?[\t ]*$/i;
const pendingAlert = /(?:^|\n)[\t ]*>[\t ]*\[(?:!(?:[a-z]+\]?)?)?$/i;

const linePrefix = /^[\s>]*/;
/**
 * A line of cells, which are written with a space after their pipe, or all
 * without: `|x| is a value` is a text.
 */
const headerLine = /^\|(?:\s|[^\s|]*(?:\|[^\s|]+)*\|?$)/;
const partialDelimiter = /^[\s:|-]*$/;

const countCells = (line: string): number =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/).length;

/** What is before a line is a row, or a header and its delimiter. */
const endsWithRow = (text: string): boolean => /\|[^\n]*\n$/.test(text);

/** The header alone is a paragraph of pipes until its delimiter is complete. */
const settleTable = (text: string): string => {
  const lastAt = text.lastIndexOf("\n") + 1;
  const last = text.slice(lastAt).replace(linePrefix, "");

  if (lastAt > 0 && partialDelimiter.test(last)) {
    const headerAt = text.lastIndexOf("\n", lastAt - 2) + 1;
    const header = text.slice(headerAt, lastAt - 1);
    const prefix = linePrefix.exec(header)?.[0] ?? "";
    const cells = header.slice(prefix.length);
    if (headerLine.test(cells) && !endsWithRow(text.slice(0, headerAt))) {
      return `${text.slice(0, lastAt)}${prefix}|${" --- |".repeat(countCells(cells))}`;
    }
  }

  const before = text.slice(0, lastAt);
  return headerLine.test(last) && !endsWithRow(before)
    ? before.replace(/\n$/, "")
    : text;
};

const startsItem = /^[\t >]*(?:[*+-]|\d{1,9}[).]|#{1,6})[\t ]/;

/** Where the lines which are read together with the last one start. */
const findLastSentence = (
  lines: readonly ScannedLine[],
  textEnd: number,
): number => {
  let sentenceAt = textEnd;
  for (const { from, text, isCode } of lines.toReversed()) {
    if (from > textEnd) continue;
    if (isCode || text.trim() === "") break;
    sentenceAt = from;
    if (startsItem.test(text)) break;
  }
  return sentenceAt;
};

const inlineToken = /`+|\*{1,3}|_{1,3}|~{1,2}|\\[\s\S]|!?\[|\]/g;
const isLetter = (character: string | undefined): boolean =>
  character !== undefined && /[\p{L}\p{N}]/u.test(character);

const address = /^\((?:\\.|[^\n()\\]|\((?:\\.|[^\n()\\])*\))*\)|^\[[^\n\]]*\]/;

/** Whether what follows the text of a link may be the start of its address. */
const isAddressPending = (rest: string): boolean => {
  if (rest === "") return true;
  if (rest.startsWith("[")) return /^\[[^\n\]]*$/.test(rest);
  if (!rest.startsWith("(") || rest.includes("\n")) return false;
  const destination = rest.slice(1).trimStart();
  const end = destination.search(destination.startsWith("<") ? />|$/ : /\s|$/);
  const title = destination.slice(end).replace(/^>/, "").trimStart();
  return title === "" || /^["'(]/.test(title);
};

interface OpenMarker {
  token: string;
  at: number;
}

interface InlineScan {
  /** The markers of emphasis to close, the last opened at the end. */
  emphasis: OpenMarker[];
  links: OpenMarker[];
  code: string | null;
  /** Where the address of a link is being written. */
  addressAt: number | null;
  /** Where the markers that nothing follows start. */
  textEnd: number;
}

const scanInline = (sentence: string): InlineScan => {
  const emphasis: OpenMarker[] = [];
  const links: OpenMarker[] = [];
  let code: string | null = null;
  let textEnd = 0;
  let trailingFrom: number | null = null;
  let addressAt: number | null = null;

  let skippedTo = 0;
  for (const { 0: token, index: at } of sentence.matchAll(inlineToken)) {
    if (at < skippedTo) continue;
    const end = at + token.length;
    const before = sentence[at - 1];
    const after = sentence[end];
    const isUnderscore = token.startsWith("_");
    const isEmphasis = /^[*_~]/.test(token);
    const isClosing =
      emphasis.at(-1)?.token === token &&
      !/\s/.test(before ?? " ") &&
      !(isUnderscore && isLetter(after));
    // the first marker of a pair, or half of the closing one
    const isPending = code === null && isEmphasis && !isClosing;
    if (!isPending) trailingFrom = null;
    else if (trailingFrom === null || textEnd !== at) trailingFrom = at;
    textEnd = end;

    if (code !== null) {
      if (token === code) code = null;
    } else if (token.startsWith("`")) {
      code = token;
    } else if (token.endsWith("[") && !token.startsWith("\\")) {
      links.push({ token, at });
    } else if (token === "]" && links.length > 0) {
      const rest = sentence.slice(end);
      if (!address.test(rest) && isAddressPending(rest)) {
        addressAt = at;
        break;
      }
      links.pop();
      skippedTo = end + (address.exec(rest)?.[0].length ?? 0);
    } else if (isClosing) {
      emphasis.pop();
    } else if (
      isEmphasis &&
      token !== "~" &&
      !isLetter(before) &&
      after !== undefined &&
      !/\s/.test(after)
    ) {
      emphasis.push({ token, at });
    }
  }

  return {
    emphasis,
    links,
    code,
    addressAt,
    textEnd:
      trailingFrom !== null && textEnd === sentence.length
        ? trailingFrom
        : sentence.length,
  };
};

/** More than anyone means to nest: what is left is not worth drawing early. */
const maxOpenMarkers = 20;

/**
 * Two markers of stars that close together (`**a *b***`) are not read as such:
 * from the end of the text, each one is written with the other character.
 */
const alternateEmphasis = (
  open: readonly OpenMarker[],
  textBefore: string,
): OpenMarker[] => {
  let inner = textBefore.at(-1);
  return open
    .toReversed()
    .map(({ token, at }) => {
      const character = token.charAt(0);
      const isSame = character === inner && character !== "~";
      const other = character === "*" ? "_" : "*";
      inner = isSame ? other : character;
      return { at, token: inner.repeat(token.length) };
    })
    .toReversed();
};

const settleInline = (text: string, lines: readonly ScannedLine[]): string => {
  const sentenceAt = findLastSentence(lines, text.length);
  const whole = text.slice(sentenceAt);
  const sentence = whole.slice(0, scanInline(whole).textEnd);
  const { emphasis, links, code, addressAt } = scanInline(sentence);

  let settled = sentence.slice(0, addressAt ?? undefined).trimEnd();
  if (code !== null) {
    settled = settled.endsWith(code)
      ? settled.slice(0, -code.length)
      : settled + code;
  }
  const markers =
    emphasis.length > maxOpenMarkers
      ? []
      : alternateEmphasis(emphasis, settled);

  // the text of a link is shown without its bracket, until it has an address
  const edits = [
    ...markers,
    ...links.map(({ token, at }) => ({ at, token, isRemoved: true })),
  ].toSorted((a, b) => b.at - a.at);
  for (const edit of edits) {
    settled =
      settled.slice(0, edit.at) +
      ("isRemoved" in edit ? "" : edit.token) +
      settled.slice(edit.at + edit.token.length);
  }
  const closing = markers
    .toReversed()
    .map(({ token }) => token)
    .join("");
  return text.slice(0, sentenceAt) + settled.trimEnd() + closing;
};

/** A longer block shows its markers as they come, rather than slow the page. */
const maxSettledLength = 20_000;

/**
 * Makes the block being written render as what it is about to be, so that
 * nothing appears as raw markers for the time of a few words.
 */
export const settleMarkdown = (tail: string): string => {
  const { lines, endsInCode } = scanLines(tail);
  if (endsInCode) {
    // the closing fence arrives one character at a time
    return tail.replace(/\n[\t >]*(?:`{1,2}|~{1,2})$/, "");
  }
  if (tail.length > maxSettledLength) return tail;
  const withoutMarker = tail
    .replace(pendingTask, "$1")
    .replace(pendingAlert, "")
    .replace(pendingNumber, "$1")
    .replace(pendingMarkerLine, "");
  const withTable = settleTable(withoutMarker);
  return withTable === withoutMarker
    ? settleInline(withTable, lines)
    : withTable;
};
