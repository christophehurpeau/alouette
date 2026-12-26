/** A piece of a code block's text, and how to render it. */
export interface CodeToken {
  /** Offset in the code. */
  from: number;
  text: string;
  /** For a `Text`; `null` for plain text. */
  className: string | null;
}
