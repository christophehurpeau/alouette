import {
  Box,
  Button,
  Code,
  DecisionBar,
  Text,
  View,
  tv,
  useAction,
} from "alouette";
import type { ActionOutcome } from "alouette";
import type { ReactNode } from "react";
import { useEffect, useEffectEvent, useReducer } from "react";
import { CodeEditor } from "./CodeEditor";
import type { EditableFileLabels } from "./EditableFileNotice";
import { EditableFileNotice } from "./EditableFileNotice";
import { MarkdownEditor } from "./MarkdownEditor";
import type { MarkdownEditorLabels } from "./MarkdownEditor.shared";
import type { CodeLanguage } from "./codeLanguage";
import type { EditableFileAction } from "./editableFileState";
import {
  editableFileReducer,
  hasUnsavedEdits,
  initialEditableFileState,
} from "./editableFileState";

/** What `onSave` answers. */
export type EditableFileSaveResult =
  /** The file is not what the draft started from; `source` is what it holds now. */
  | { status: "conflict"; source: string }
  /** Shown as is; nothing was written. */
  | { status: "invalid"; error: string }
  /** `source` is what the file holds now, which the editor then treats as saved. */
  | { status: "saved"; source: string; warnings: string[] };

export interface EditableFileProps {
  /** What the file holds: the text the editor opens on, and what Save is checked against. */
  source: string;
  /**
   * Saves `source` unless the file no longer holds `expectedSource`. A thrown
   * error (the server unreachable) is worded by `errorToMessage`.
   */
  onSave: (
    source: string,
    expectedSource: string,
  ) => Promise<EditableFileSaveResult>;
  /** As on `ActionButton`: words what `onSave` threw. */
  errorToMessage: (error: unknown) => string;
  /** As `expectedDurationMs` on `ActionButton`, for the Save button. */
  expectedSaveDurationMs: number;
  /** `markdown` opens `MarkdownEditor`, any other `CodeEditor` (see `codeLanguageOfPath`). */
  language: CodeLanguage;
  /** Accessible name of the editor. */
  "aria-label": string;
  /** Shown above the editor. */
  path?: string;
  /** Opens with this text instead of `source`, unsaved: a suggested edit to review. */
  initialValue?: string;
  /**
   * Called when what would be lost by closing the file changes, not at each key:
   * `true` with a draft the file does not hold, or a conflict to resolve. It
   * stays `true` while a save is pending, and after one that failed or was
   * refused. Typing back to the saved text, Revert, a save and "Discard my
   * edits" give `false`.
   *
   * A host starts from `false`: mounting calls it only when unsaved (with
   * `initialValue`), and unmounting while unsaved calls it with `false`. A new
   * `source` does not drop the draft, even for another file: give each file its
   * own `key`.
   */
  onDirtyChange?: (dirty: boolean) => void;
  /** An offset in the opening text to put the cursor at, and to focus. */
  cursor?: number | null;
  className?: string;
  /** Numbers the lines in the editor's gutter. */
  lineNumbers?: boolean;
  /**
   * Takes its parent's height: the editor scrolls inside it, under the path, the
   * actions and the notices, which stay in view.
   */
  fill?: boolean;
  /** With `fill`: beside the path in the header, e.g. a switch to another view of the file. */
  headerExtra?: ReactNode;
  /**
   * With `fill`: shown in the editor's place, given the draft, e.g. the draft's
   * diff. The draft is this component's state, not the editor's, so unsaved
   * edits survive the editor being swapped out and come back with it. During a
   * conflict the editor takes its place, to show what the two versions differ by.
   */
  renderView?: (draft: string) => ReactNode;
  /** Translates the actions and the notices. Defaults to English. */
  labels?: Partial<EditableFileLabels>;
  /** `labels` of the `MarkdownEditor`. */
  markdownEditorLabels?: Partial<MarkdownEditorLabels>;
}

const defaultLabels: EditableFileLabels = {
  save: "Save",
  revert: "Revert",
  saved: "Saved.",
  savedWithWarnings: "Saved, with warnings:",
  conflict: "The file changed since it was opened.",
  conflictDiff:
    "Lines marked − are what it holds now, lines marked + are yours.",
  conflictDetails:
    "Keep your edits, and the next save replaces it, or discard them to open what it holds now.",
  discardEdits: "Discard my edits",
  keepEdits: "Keep my edits",
};

const editableFileVariants = tv({
  slots: {
    column: "gap-xs",
    path: "max-w-full self-start text-sm",
    bar: "flex-row flex-wrap items-center gap-m",
    actions: "w-auto",
  },
  variants: {
    fill: {
      true: {
        column: "min-h-0 flex-1",
        path: "shrink self-center",
        actions: "ml-auto",
      },
      false: { bar: "justify-end" },
    },
  },
});

/** What Save shows: a conflict is neither saved nor failed, its notice tells it. */
const saveOutcomes: Record<EditableFileSaveResult["status"], ActionOutcome> = {
  conflict: "neutral",
  invalid: "failed",
  saved: "success",
};

const answered = (result: EditableFileSaveResult): EditableFileAction => {
  switch (result.status) {
    case "conflict":
      return { type: "conflicted", source: result.source };
    case "invalid":
      return { type: "failed", message: result.error };
    case "saved":
      return {
        type: "saved",
        source: result.source,
        warnings: result.warnings,
      };
    default:
      throw new Error(`Unhandled result: ${JSON.stringify(result)}`);
  }
};

/**
 * One file edited as the text it is, with the outcome of a save told where it
 * happens: a refusal as the caller worded it, warnings (the file is saved), or a
 * conflict to resolve, when the file changed meanwhile: the editor then shows how
 * the draft differs from what the file holds, for the choice to be an informed one.
 *
 * `source` changing with no unsaved edit is adopted; with some, it is a conflict,
 * as a refused save would be: a refetch never eats what is being typed, and Save
 * never overwrites the outside change unknowingly.
 */
export function EditableFile({
  source,
  onSave,
  errorToMessage,
  expectedSaveDurationMs,
  language,
  "aria-label": ariaLabel,
  path,
  initialValue,
  onDirtyChange,
  cursor,
  className,
  lineNumbers,
  fill = false,
  headerExtra,
  renderView,
  labels: customLabels,
  markdownEditorLabels,
}: EditableFileProps): ReactNode {
  const [state, dispatch] = useReducer(
    editableFileReducer,
    { source, initialValue },
    initialEditableFileState,
  );
  if (source !== state.source) dispatch({ type: "sourceChanged", source });

  const { base, draft, outcome } = state;
  const dirty = draft !== base;
  const savable = dirty && outcome.kind !== "conflict";

  const unsaved = hasUnsavedEdits(state);
  const emitDirtyChange = useEffectEvent((next: boolean) =>
    onDirtyChange?.(next),
  );
  useEffect(() => {
    if (!unsaved) return undefined;
    emitDirtyChange(true);
    return () => {
      emitDirtyChange(false);
    };
  }, [unsaved]);

  const saveAction = useAction<unknown, Promise<EditableFileSaveResult>>(
    async () => {
      dispatch({ type: "submitted" });
      try {
        const result = await onSave(draft, base);
        dispatch(answered(result));
        return result;
      } catch (error) {
        dispatch({ type: "failed", message: errorToMessage(error) });
        throw error;
      }
    },
    {
      expectedDurationMs: expectedSaveDurationMs,
      outcomeOf: ({ status }) => saveOutcomes[status],
    },
  );

  const edit = (next: string): void => {
    dispatch({ type: "edited", draft: next });
    saveAction.reset();
  };

  const editorProps = {
    "aria-label": ariaLabel,
    lineNumbers,
    fill,
    cursor,
    value: draft,
    compareTo: outcome.kind === "conflict" ? outcome.source : undefined,
    onChange: edit,
    onSaveShortcut: () => {
      if (savable) saveAction.press(undefined);
    },
  };
  const editor =
    language === "markdown" ? (
      <MarkdownEditor {...editorProps} labels={markdownEditorLabels} />
    ) : (
      <CodeEditor {...editorProps} language={language} />
    );

  const labels = { ...defaultLabels, ...customLabels };
  const styles = editableFileVariants({ fill });

  const pathCode =
    path === undefined ? null : <Code className={styles.path()}>{path}</Code>;
  const notice = (
    <EditableFileNotice
      outcome={outcome}
      labels={labels}
      onDiscardEdits={() => {
        dispatch({ type: "editsDiscarded" });
      }}
      onKeepEdits={() => {
        dispatch({ type: "editsKept" });
      }}
    />
  );
  const actions = (
    <>
      <View role="status">
        {outcome.kind === "saved" && !dirty ? (
          <Text className="text-sm text-muted">{labels.saved}</Text>
        ) : null}
      </View>
      <DecisionBar
        className={styles.actions()}
        dismissText={labels.revert}
        primary={
          <Button action={saveAction} text={labels.save} disabled={!savable} />
        }
        onDismiss={
          savable
            ? () => {
                edit(base);
              }
            : undefined
        }
      />
    </>
  );

  if (fill) {
    return (
      <View className={styles.column({ className })}>
        <View className={styles.bar()}>
          {pathCode}
          {headerExtra}
          {actions}
        </View>
        {notice}
        {/* p-0: `surface` pads, and the editor insets itself */}
        <Box className="surface min-h-0 flex-1 p-0">
          {renderView === undefined || outcome.kind === "conflict"
            ? editor
            : renderView(draft)}
        </Box>
      </View>
    );
  }

  return (
    <View className={styles.column({ className })}>
      {pathCode}
      {editor}
      {notice}
      <View className={styles.bar()}>{actions}</View>
    </View>
  );
}
