/**
 * CodeMirror holds a document with `\n` line breaks, whatever it was given. A
 * text of `\r\n` ones is converted on the way in and back on the way out, by its
 * first line break: one mixing both comes out with that one alone.
 */
export const lineBreakOf = (text: string): "\n" | "\r\n" => {
  const at = text.indexOf("\n");
  return at > 0 && text[at - 1] === "\r" ? "\r\n" : "\n";
};

export const withoutCarriageReturns = (text: string): string =>
  text.replaceAll(/\r\n?/gu, "\n");

export const withLineBreaks = (
  text: string,
  lineBreak: "\n" | "\r\n",
): string => (lineBreak === "\n" ? text : text.replaceAll("\n", lineBreak));
