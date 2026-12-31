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
  /** The error of a value that cannot be added. */
  validate:
    | ((value: string, values: readonly string[]) => string | undefined)
    | undefined;
}

/** Why a value was refused, for the message under the field. */
export type TagRejection =
  | { reason: "duplicate"; value: string }
  | { reason: "full"; maxValues: number }
  | { reason: "invalid"; error: string };

export interface CommittedTags {
  /** With what the text added, last. */
  values: string[];
  /** What the text held and was refused, to put back in the input. */
  rejectedText: string;
  /** Why the first of the refused values was. */
  rejection: TagRejection | null;
}

/**
 * Adds each value of `text` to `values`. A value repeated within the text is
 * added once; one already in `values` is refused like an invalid one, or one
 * over `maxValues`.
 */
export function commitTags({
  text,
  values,
  maxValues,
  allowDuplicates,
  validate,
}: CommitTagsParams): CommittedTags {
  const typed = splitTags(text);
  const candidates = allowDuplicates ? typed : [...new Set(typed)];
  const next = [...values];
  const rejected: string[] = [];
  let firstRejection: TagRejection | null = null;

  const findRejection = (value: string): TagRejection | null => {
    if (!allowDuplicates && next.includes(value)) {
      return { reason: "duplicate", value };
    }
    if (maxValues !== undefined && next.length >= maxValues) {
      return { reason: "full", maxValues };
    }
    const error = validate?.(value, next);
    return error === undefined ? null : { reason: "invalid", error };
  };

  for (const value of candidates) {
    const rejection = findRejection(value);
    if (rejection === null) {
      next.push(value);
    } else {
      rejected.push(value);
      firstRejection ??= rejection;
    }
  }
  return {
    values: next,
    rejectedText: rejected.join(", "),
    rejection: firstRejection,
  };
}
