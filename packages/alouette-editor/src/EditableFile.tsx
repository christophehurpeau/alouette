import {
  Box,
  Button,
  Code,
  DecisionBar,
  Text,
  View,
  settledDisplayDurationMs,
  tv,
} from "alouette";
import type { ReactNode } from "react";
import { useEffect, useReducer, useRef } from "react";
import { CodeEditor } from "./CodeEditor";
import type { EditableFileLabels } from "./EditableFileNotice";
import { EditableFileNotice } from "./EditableFileNotice";
import { MarkdownEditor } from "./MarkdownEditor";
import type { MarkdownEditorLabels } from "./MarkdownEditor.shared";
import type { CodeLanguage } from "./codeLanguage";
import type { EditableFileState } from "./editableFileState";
import {
  editableFileReducer,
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
  "aria-label": string;
  /** Shown above the editor. */
  path?: string;
  /** Opens with this text instead of `source`, unsaved: a suggested edit to review. */
  initialValue?: string;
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
   * edits survive the editor being swapped out and come back with it.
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
  conflictDetails:
    "Reload to drop your edits and open what it holds now, or keep editing: the next save replaces it.",
  reload: "Reload",
  keepEditing: "Keep editing",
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

const saveButtonState = ({
  submitted,
  settled,
  outcome,
}: EditableFileState): "failed" | "loading" | "success" | undefined => {
  if (submitted !== null) return "loading";
  if (!settled) return undefined;
  return outcome.kind === "failed" ? "failed" : "success";
};

/**
 * One file edited as the text it is, with the outcome of a save told where it
 * happens: a refusal as the caller worded it, warnings (the file is saved), or a
 * conflict to resolve, when the file changed meanwhile.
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

  const { base, draft, outcome, settled } = state;
  const dirty = draft !== base;
  const savable = dirty && outcome.kind !== "conflict";

  useEffect(() => {
    if (!settled) return undefined;
    const timer = setTimeout(() => {
      dispatch({ type: "settledTimeout" });
    }, settledDisplayDurationMs);
    return () => {
      clearTimeout(timer);
    };
  }, [settled]);

  const submit = async (): Promise<void> => {
    const result = await onSave(draft, base);
    if (result.status === "saved") {
      const { source: written, warnings } = result;
      dispatch({ type: "saved", source: written, warnings });
    } else if (result.status === "invalid") {
      dispatch({ type: "failed", message: result.error });
    } else {
      dispatch({ type: "conflicted", source: result.source });
    }
  };

  // A `Button` rather than an `ActionButton`, which would show a success for any
  // answer, a refusal included, and know nothing of ⌘S. A second save while one
  // runs is dropped.
  const savingRef = useRef(false);
  const save = (): void => {
    if (!savable || savingRef.current) return;
    savingRef.current = true;
    dispatch({ type: "submitted" });
    submit()
      .catch((error: unknown) => {
        // oxlint-disable-next-line no-console -- as `ActionButton`: the notice only shows its wording
        console.error("Unexpected error caught in EditableFile", error);
        dispatch({ type: "failed", message: errorToMessage(error) });
      })
      .finally(() => {
        savingRef.current = false;
      });
  };

  const editorProps = {
    "aria-label": ariaLabel,
    lineNumbers,
    fill,
    cursor,
    value: draft,
    onChange: (next: string) => {
      dispatch({ type: "edited", draft: next });
    },
    onSaveShortcut: save,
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
      onReload={() => {
        dispatch({ type: "reloaded" });
      }}
      onKeepEditing={() => {
        dispatch({ type: "editingKept" });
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
          <Button
            expectedDurationMs={expectedSaveDurationMs}
            text={labels.save}
            disabled={!savable}
            state={saveButtonState(state)}
            onPress={save}
          />
        }
        onDismiss={
          savable
            ? () => {
                dispatch({ type: "edited", draft: base });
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
          {renderView === undefined ? editor : renderView(draft)}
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
