import { scanLines } from "./scanLines";

/** A character Unicode keeps for internal use: no text holds it. */
const hardBreakMark = "\uFDD0";

/** A table, a heading and a rule have no line break: a mark would change them. */
const cannotBreak = /\||^[\s>]*#{1,6}\s|^[\s*=>_-]*$/;

/**
 * Two spaces at the end of a line break it. The parser drops them, which makes
 * it the same as a line that only wraps: they are marked before it reads them.
 */
export const markHardBreaks = (source: string): string => {
  if (!/ {2}\r?\n/.test(source)) return source;
  return scanLines(source)
    .lines.map(({ text, isCode }) =>
      isCode || cannotBreak.test(text)
        ? text
        : text.replace(/(\S) {2,}\r?$/, `$1${hardBreakMark}`),
    )
    .join("\n");
};

/** For where a mark is no line break: the end of a paragraph, a code. */
export const withoutHardBreakMarks = (text: string): string =>
  text.replaceAll(hardBreakMark, "");

const markedBreak = new RegExp(`${hardBreakMark}\\n`, "g");

/** The lines of a marked text, each one wrapped again. */
export const splitAtHardBreaks = (text: string): string[] =>
  text
    .split(markedBreak)
    .map((line) => withoutHardBreakMarks(line).replaceAll("\n", " "));
