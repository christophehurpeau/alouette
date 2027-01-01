import { scanLines } from "./scanLines";

/** A control character, at which the parser ends an address. */
const hardBreakMark = "\u007F";

const delimiterLine = /^[\s>|:]*-[\s>|:-]*$/;
/** A heading, a rule, an item with no text yet: a mark would change them. */
const cannotBreak =
  /^[\s>]*#{1,6}\s|^[\s*=>_-]*$|^[\s>]*(?:(?:[*+-]|\d{1,9}[).])\s+)+(?:\[[ x]\]\s*)?$/i;

/** For where a mark is no line break: the end of a paragraph, a code. */
export const withoutHardBreakMarks = (text: string): string =>
  text.replaceAll(hardBreakMark, "");

/**
 * Two spaces at the end of a line break it. The parser drops them, which makes
 * it the same as a line that only wraps: they are marked before it reads them.
 */
export const markHardBreaks = (source: string): string => {
  if (!/ {2}\r?\n/.test(source)) return source;
  const { lines } = scanLines(source);
  // the mark would be a cell more
  const hasTable = lines.some(
    ({ text }, index) =>
      text.includes("|") && delimiterLine.test(lines[index + 1]?.text ?? ""),
  );
  return lines
    .map(({ text, isCode }) =>
      isCode || cannotBreak.test(text) || (hasTable && text.includes("|"))
        ? text
        : text.replace(/(\S) {2,}$/, `$1${hardBreakMark}`),
    )
    .join("\n");
};

const markedBreak = new RegExp(`${hardBreakMark}\\n`, "g");

/** The lines of a marked text, each one wrapped again. */
export const splitAtHardBreaks = (text: string): string[] =>
  text
    .split(markedBreak)
    .map((line) => withoutHardBreakMarks(line).replaceAll("\n", " "));
