import { scanLines } from "./scanLines";

export interface MarkdownSplit {
  /** Complete blocks: more text cannot change them. */
  closed: string[];
  tail: string;
}

const splitFrom = (text: string): MarkdownSplit => {
  const starts = scanLines(text)
    .lines.filter(({ startsBlock }) => startsBlock)
    .map(({ from }) => from);
  return {
    closed: starts.map((start, index) =>
      text.slice(starts[index - 1] ?? 0, start),
    ),
    tail: text.slice(starts.at(-1) ?? 0),
  };
};

/**
 * Cuts a text after its complete blocks. For a text that grows, it looks only at
 * what follows the blocks already closed: the result depends on the text alone,
 * the memory is a cache.
 */
export const createMarkdownSplitter = (): ((text: string) => MarkdownSplit) => {
  let previousText = "";
  let previous: MarkdownSplit = { closed: [], tail: "" };

  return (text) => {
    if (text === previousText) return previous;
    if (text.startsWith(previousText)) {
      const tailFrom = previousText.length - previous.tail.length;
      const { closed, tail } = splitFrom(text.slice(tailFrom));
      previous = {
        closed:
          closed.length === 0
            ? previous.closed
            : [...previous.closed, ...closed],
        tail,
      };
    } else {
      previous = splitFrom(text);
    }
    previousText = text;
    return previous;
  };
};
