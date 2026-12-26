/** What a line of markdown is, by the prefix it starts with. */
export type LineType = "h1" | "h2" | "h3" | "ol" | "quote" | "task" | "ul";

const linePatterns: Record<LineType, RegExp> = {
  h1: /^#\s/u,
  h2: /^##\s/u,
  h3: /^###\s/u,
  ol: /^\d+\.\s/u,
  quote: /^>/u,
  task: /^[-*+]\s\[[ x]\]\s/iu,
  ul: /^[-*+]\s(?!\[[ x]\]\s)/iu,
};

export const isLineType = (line: string, type: LineType): boolean =>
  linePatterns[type].test(line);

/**
 * The bare content of a line, whatever its type. Always the end of the line:
 * only what precedes it is removed, the separator space included. Most specific
 * prefix first.
 */
export const stripLinePrefix = (line: string): string =>
  line
    .replace(/^(?:-{3,}|\*{3,}|_{3,})\s*$/u, "")
    .replace(/^#{1,6}\s/u, "")
    .replace(/^[-*+]\s\[[ x]\]\s/iu, "")
    .replace(/^[-*+]\s/u, "")
    .replace(/^\d+\.\s/u, "")
    .replace(/^>+\s?/u, "");

const linePrefixes: Record<LineType, (index: number) => string> = {
  h1: () => "# ",
  h2: () => "## ",
  h3: () => "### ",
  ol: (index) => `${String(index + 1)}. `,
  quote: () => "> ",
  task: () => "- [ ] ",
  ul: () => "- ",
};

/** `index` is the line's rank among those formatted together: it numbers a list. */
export const linePrefix = (type: LineType, index: number): string =>
  linePrefixes[type](index);
