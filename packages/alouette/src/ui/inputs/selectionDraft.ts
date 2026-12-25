/**
 * The choices made in an open panel and not applied yet: whether each value
 * pressed is now checked. Kept apart from the applied values rather than as a
 * copy of them, so a value applied from elsewhere meanwhile (a live update) is
 * neither lost nor undone when the draft is applied.
 */
export type SelectionDraft = ReadonlyMap<string, boolean>;

export const emptySelectionDraft: SelectionDraft = new Map();

/** The values once the draft is applied, those it adds last. */
export function applySelectionDraft(
  values: readonly string[],
  draft: SelectionDraft,
): string[] {
  const added = [...draft]
    .filter(([value, checked]) => checked && !values.includes(value))
    .map(([value]) => value);
  return [...values.filter((value) => draft.get(value) !== false), ...added];
}

export function toggleInSelectionDraft(
  values: readonly string[],
  draft: SelectionDraft,
  value: string,
): SelectionDraft {
  const checked = draft.get(value) ?? values.includes(value);
  return new Map(draft).set(value, !checked);
}

export function selectionDraftChanges(
  values: readonly string[],
  draft: SelectionDraft,
): boolean {
  return [...draft].some(
    ([value, checked]) => checked !== values.includes(value),
  );
}
