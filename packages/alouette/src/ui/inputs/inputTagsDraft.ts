const separatorPattern = /[\n\r,]/g;

function countSeparators(text: string): number {
  return text.match(separatorPattern)?.length ?? 0;
}

/**
 * Whether the edit typed or pasted a separator. Counted against the text
 * before it: a rejected list stays in the input with its commas, and fixing
 * one of its values must not commit the others at each keystroke.
 */
export function addsSeparator(previous: string, next: string): boolean {
  return countSeparators(next) > countSeparators(previous);
}

/** The values of a comma or newline separated text, trimmed, empty ones dropped. */
export function splitTags(text: string): string[] {
  return text
    .split(separatorPattern)
    .map((value) => value.trim())
    .filter((value) => value !== "");
}

export interface CommitTagsParams {
  text: string;
  values: readonly string[];
  maxValues: number | undefined;
  allowDuplicates: boolean;
  validate: ((value: string, values: readonly string[]) => boolean) | undefined;
}

export interface CommittedTags {
  /** With what the text added, last. */
  values: string[];
  /** What the text held and was refused, to put back in the input. */
  rejectedText: string;
}

/**
 * Adds each value of `text` to `values`. A value repeated within the text is
 * added once; one already in `values` is refused like an invalid one, or one
 * over `maxValues`.
 */
export function commitTags({
  text,
  values,
  maxValues = Infinity,
  allowDuplicates,
  validate,
}: CommitTagsParams): CommittedTags {
  const typed = splitTags(text);
  const candidates = allowDuplicates ? typed : [...new Set(typed)];
  const next = [...values];
  const rejected: string[] = [];
  for (const value of candidates) {
    const accepted =
      next.length < maxValues &&
      (allowDuplicates || !next.includes(value)) &&
      (validate === undefined || validate(value, next));
    (accepted ? next : rejected).push(value);
  }
  return { values: next, rejectedText: rejected.join(", ") };
}
