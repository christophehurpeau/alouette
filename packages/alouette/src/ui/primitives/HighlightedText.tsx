import type { ReactNode } from "react";
import { HighlightMark } from "./HighlightMark";
import { Text, type TextProps } from "./Text";
import { findTextRanges } from "./findTextRanges";

export interface HighlightedTextProps extends Omit<TextProps, "children"> {
  text: string;
  /**
   * What to mark in `text`, whatever its case and accents. A string is one
   * phrase, spaces included; an array is several terms, each marked on its own.
   */
  query: string | readonly string[];
  /**
   * Merged over the mark's classes. Needed when the text is not in the body
   * family: `font-heading-extrabold`, `font-mono-bold`.
   */
  highlightClassName?: string;
}

/**
 * A `Text` with the parts matching a search marked: the title of a search
 * result, an option of a filtered list. The mark is visual only, the text is
 * read as one sentence.
 */
export function HighlightedText({
  text,
  query,
  highlightClassName,
  ...props
}: HighlightedTextProps): ReactNode {
  const ranges = findTextRanges(text, query);
  if (ranges.length === 0) return <Text {...props}>{text}</Text>;

  const parts: ReactNode[] = [];
  let end = 0;
  for (const range of ranges) {
    if (range.start > end) parts.push(text.slice(end, range.start));
    parts.push(
      <HighlightMark key={range.start} className={highlightClassName}>
        {text.slice(range.start, range.end)}
      </HighlightMark>,
    );
    end = range.end;
  }
  if (end < text.length) parts.push(text.slice(end));
  return <Text {...props}>{parts}</Text>;
}
