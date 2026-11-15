const ellipsis = "…";

function cutMiddle(text: string, kept: number): string {
  const headLength = Math.ceil(kept / 2);
  const tailLength = kept - headLength;
  return `${text.slice(0, headLength)}${ellipsis}${text.slice(text.length - tailLength)}`;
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
  let low = 0;
  let high = text.length - 1;
  while (low < high) {
    const kept = Math.ceil((low + high) / 2);
    if (measure(cutMiddle(text, kept)) <= width) low = kept;
    else high = kept - 1;
  }
  return cutMiddle(text, low);
}
