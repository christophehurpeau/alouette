/** What the last save said, or a change of the file found meanwhile. */
export type EditableFileOutcome =
  /** `source` is what the file holds now, unlike what the draft started from */
  | { kind: "conflict"; source: string }
  | { kind: "failed"; message: string }
  | { kind: "none" }
  | { kind: "saved"; warnings: string[] };

export interface EditableFileState {
  /** the caller's `source`, as last seen */
  source: string;
  /** what the draft started from, and what a save is checked against */
  base: string;
  draft: string;
  /** the text of the save in flight */
  submitted: string | null;
  outcome: EditableFileOutcome;
}

export type EditableFileAction =
  | { type: "conflicted"; source: string }
  | { type: "edited"; draft: string }
  | { type: "editsDiscarded" }
  | { type: "editsKept" }
  | { type: "failed"; message: string }
  | { type: "saved"; source: string; warnings: string[] }
  | { type: "sourceChanged"; source: string }
  | { type: "submitted" };

const none: EditableFileOutcome = { kind: "none" };

export const initialEditableFileState = ({
  source,
  initialValue,
}: {
  source: string;
  initialValue: string | undefined;
}): EditableFileState => ({
  source,
  base: source,
  draft: initialValue ?? source,
  submitted: null,
  outcome: none,
});

const withoutConflict = (outcome: EditableFileOutcome): EditableFileOutcome =>
  outcome.kind === "conflict" ? none : outcome;

/**
 * With no unsaved edit, a new `source` is adopted. With some, it is a conflict,
 * unless it is the draft itself, the save in flight read back before its answer,
 * or the text the draft started from.
 */
const onSourceChanged = (
  state: EditableFileState,
  source: string,
): EditableFileState => {
  const outcome = withoutConflict(state.outcome);
  if (state.draft === state.base) {
    return { ...state, source, base: source, draft: source, outcome };
  }
  if (
    source === state.draft ||
    source === state.submitted ||
    source === state.base
  ) {
    return { ...state, source, base: source, outcome };
  }
  return { ...state, source, outcome: { kind: "conflict", source } };
};

/**
 * A conflict counts even with the draft typed back to what it started from:
 * the file no longer holds that text, and the choice is still to be made.
 */
export const hasUnsavedEdits = ({
  base,
  draft,
  outcome,
}: EditableFileState): boolean => draft !== base || outcome.kind === "conflict";

export const editableFileReducer = (
  state: EditableFileState,
  action: EditableFileAction,
): EditableFileState => {
  switch (action.type) {
    case "edited":
      return {
        ...state,
        draft: action.draft,
        // a conflict is not answered by typing
        outcome: state.outcome.kind === "conflict" ? state.outcome : none,
      };
    case "sourceChanged":
      return onSourceChanged(state, action.source);
    case "submitted":
      return { ...state, submitted: state.draft };
    case "saved":
      // not `source`: a caller leaving it as it was changed nothing
      return {
        ...state,
        base: action.source,
        // typed while saving: kept, and unsaved against what was saved
        draft: state.draft === state.submitted ? action.source : state.draft,
        submitted: null,
        outcome: { kind: "saved", warnings: action.warnings },
      };
    case "failed":
      return {
        ...state,
        submitted: null,
        outcome: { kind: "failed", message: action.message },
      };
    case "conflicted":
      return {
        ...state,
        submitted: null,
        outcome: { kind: "conflict", source: action.source },
      };
    case "editsDiscarded":
      return state.outcome.kind === "conflict"
        ? {
            ...state,
            base: state.outcome.source,
            draft: state.outcome.source,
            outcome: none,
          }
        : state;
    case "editsKept":
      return state.outcome.kind === "conflict"
        ? { ...state, base: state.outcome.source, outcome: none }
        : state;
    default:
      throw new Error(`Unhandled action: ${JSON.stringify(action)}`);
  }
};
