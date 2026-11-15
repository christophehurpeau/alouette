const ellipsis = "…";
const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

// By grapheme, so an emoji (even a composed one, a flag or a family) is never
// split.
function cutMiddle(characters: string[], kept: number): string {
  const headLength = Math.ceil(kept / 2);
  const tailLength = kept - headLength;
  const head = characters.slice(0, headLength).join("");
  const tail = characters.slice(characters.length - tailLength).join("");
  return `${head}${ellipsis}${tail}`;
}

/**
 * The longest `head…tail` of `text` whose `measure` fits `width`, the
 * characters kept split evenly between both ends. `text` itself when it fits.
 */
export function truncateMiddle(
  text: string,
  width: number,
  measure: (candidate: string) => number,
): string {
  if (measure(text) <= width) return text;
  const characters = [...graphemes.segment(text)].map(({ segment }) => segment);
  let low = 0;
  let high = characters.length - 1;
  while (low < high) {
    const kept = Math.ceil((low + high) / 2);
    if (measure(cutMiddle(characters, kept)) <= width) low = kept;
    else high = kept - 1;
  }
  return cutMiddle(characters, low);
}
