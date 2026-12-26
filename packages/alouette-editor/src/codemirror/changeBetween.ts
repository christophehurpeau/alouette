/**
 * The single change turning `current` into `next`: the common prefix and
 * suffix are kept, so the selection and the undo history outside the changed
 * span survive. A character diff would find a smaller edit and take minutes on
 * a large replacement.
 */
export const changeBetween = (
  current: string,
  next: string,
): { from: number; to: number; insert: string } | null => {
  if (current === next) return null;
  const limit = Math.min(current.length, next.length);
  let prefix = 0;
  while (prefix < limit && current[prefix] === next[prefix]) prefix += 1;
  let suffix = 0;
  while (
    suffix < limit - prefix &&
    current[current.length - 1 - suffix] === next[next.length - 1 - suffix]
  ) {
    suffix += 1;
  }
  return {
    from: prefix,
    to: current.length - suffix,
    insert: next.slice(prefix, next.length - suffix),
  };
};
