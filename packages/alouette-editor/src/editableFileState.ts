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
  /** the outcome is recent: the Save button shows it */
  settled: boolean;
}

export type EditableFileAction =
  | { type: "conflicted"; source: string }
  | { type: "edited"; draft: string }
  | { type: "editingKept" }
  | { type: "failed"; message: string }
  | { type: "reloaded" }
  | { type: "saved"; source: string; warnings: string[] }
  | { type: "settledTimeout" }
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
  settled: false,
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
        settled: false,
      };
    case "sourceChanged":
      return onSourceChanged(state, action.source);
    case "submitted":
      return { ...state, submitted: state.draft, settled: false };
    case "saved":
      // not `source`: a caller leaving it as it was changed nothing
      return {
        ...state,
        base: action.source,
        // typed while saving: kept, and unsaved against what was saved
        draft: state.draft === state.submitted ? action.source : state.draft,
        submitted: null,
        outcome: { kind: "saved", warnings: action.warnings },
        settled: true,
      };
    case "failed":
      return {
        ...state,
        submitted: null,
        outcome: { kind: "failed", message: action.message },
        settled: true,
      };
    case "conflicted":
      return {
        ...state,
        submitted: null,
        outcome: { kind: "conflict", source: action.source },
      };
    case "reloaded":
      return state.outcome.kind === "conflict"
        ? {
            ...state,
            base: state.outcome.source,
            draft: state.outcome.source,
            outcome: none,
          }
        : state;
    case "editingKept":
      return state.outcome.kind === "conflict"
        ? { ...state, base: state.outcome.source, outcome: none }
        : state;
    case "settledTimeout":
      return { ...state, settled: false };
    default:
      throw new Error(`Unhandled action: ${JSON.stringify(action)}`);
  }
};
