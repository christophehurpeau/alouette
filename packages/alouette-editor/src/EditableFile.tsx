import {
  Box,
  Button,
  Code,
  ErrorMessage,
  Text,
  View,
  WarningMessage,
} from "alouette";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { CodeEditor } from "./CodeEditor";
import { MarkdownEditor } from "./MarkdownEditor";
import type { CodeLanguage } from "./codeLanguage";

/** What `onSave` answers. */
export type EditableFileSaveResult =
  /** the file changed on disk since the editor opened it; `source` is what it holds now */
  | { status: "conflict"; source: string }
  /** shown as is; nothing was written */
  | { status: "invalid"; error: string }
  /** `source` is what is on disk now, which the editor then treats as saved */
  | { status: "saved"; source: string; warnings: string[] };

export interface EditableFileProps {
  /** what is on disk: the text the editor opens on, and what Save is checked against */
  source: string;
  /**
   * Saves `source` unless the file no longer holds `expectedSource`. A thrown
   * error (the server unreachable) is worded by `errorToMessage`.
   */
  onSave: (
    source: string,
    expectedSource: string,
  ) => Promise<EditableFileSaveResult>;
  /** as on `ActionButton`: words what `onSave` threw */
  errorToMessage: (error: unknown) => string;
  /** `markdown` opens the markdown editor, any other the code editor (`codeLanguageOfPath`) */
  language: CodeLanguage;
  "aria-label": string;
  /** shown above the editor */
  path?: string;
  /** opens with this text instead of `source`, unsaved: a suggested edit to review */
  initialValue?: string;
  /** an offset in the opening text to put the cursor at */
  cursor?: number | null;
  className?: string;
  /** numbers the lines in the editor's gutter */
  lineNumbers?: boolean;
  /**
   * Takes its parent's height: the editor scrolls inside it, between the path
   * above and the notices and the save bar below, which stay in view.
   */
  fill?: boolean;
  /** with `fill`: beside the path in the header, e.g. a switch to another view of the file */
  headerExtra?: ReactNode;
  /**
   * With `fill`: shown in the editor's place, given the draft, e.g. the draft's
   * diff. The draft is this component's state, not the editor's, so unsaved
   * edits survive the editor being swapped out and come back with it.
   */
  renderView?: (draft: string) => ReactNode;
}

/** as `ActionButton`'s */
const settledDisplayDurationMs = 4000;

type Notice =
  | { kind: "conflict"; source: string }
  | { kind: "invalid"; error: string }
  | { kind: "none" }
  | { kind: "saved"; warnings: string[] };

/**
 * One file edited as the text it is, with the three outcomes of a save told
 * where they happen: a refusal is shown as the server worded it, warnings are
 * listed under the editor (the file is saved), and a file that changed on disk
 * offers to reload it (dropping the edits) or to keep editing (the next save
 * then replaces what is on disk, knowingly). It knows nothing about routes: the
 * caller's `onSave` does the call.
 *
 * `source` changing under a mounted editor with no unsaved edit is adopted; with
 * unsaved edits it is a conflict, as a refused save would be: a refetch never
 * eats what is being typed, and Save never overwrites the outside change
 * unknowingly.
 */
export function EditableFile({
  source,
  onSave,
  errorToMessage,
  language,
  "aria-label": ariaLabel,
  path,
  initialValue,
  cursor = null,
  className,
  lineNumbers = false,
  fill = false,
  headerExtra,
  renderView,
}: EditableFileProps): ReactNode {
  const [lastSource, setLastSource] = useState(source);
  // what the editor opened on and Save is checked against
  const [base, setBase] = useState(source);
  const [draft, setDraft] = useState(initialValue ?? source);
  const [notice, setNotice] = useState<Notice>({ kind: "none" });
  // how the last save ended, shown in the button for a moment, as `ActionButton`
  const [settled, setSettled] = useState<"failed" | "success" | null>(null);
  // the text a save in flight wrote: read back before its answer, it is no outside change
  const [inFlight, setInFlight] = useState<string | null>(null);

  if (source !== lastSource) {
    setLastSource(source);
    if (draft === base) {
      setDraft(source);
      setBase(source);
    } else if (source === draft || source === inFlight) {
      setBase(source);
    } else if (source !== base) {
      setNotice({ kind: "conflict", source });
    }
  }

  const dirty = draft !== base;
  const savable = dirty && notice.kind !== "conflict";

  useEffect(() => {
    if (settled === null) return undefined;
    const timer = setTimeout(() => {
      setSettled(null);
    }, settledDisplayDurationMs);
    return () => {
      clearTimeout(timer);
    };
  }, [settled]);

  /** a new draft answers what the last save said, except a conflict to resolve */
  const edit = (next: string): void => {
    setDraft(next);
    setSettled(null);
    setNotice((current) =>
      current.kind === "conflict" ? current : { kind: "none" },
    );
  };

  const submit = async (submitted: string): Promise<void> => {
    const result = await onSave(submitted, base);
    if (result.status === "saved") {
      // not `lastSource`: a caller leaving `source` as it was changed nothing
      setBase(result.source);
      // typed while saving: kept, and unsaved against what was saved
      setDraft((current) => (current === submitted ? result.source : current));
      setNotice({ kind: "saved", warnings: result.warnings });
      setSettled("success");
    } else if (result.status === "invalid") {
      setNotice({ kind: "invalid", error: result.error });
      setSettled("failed");
    } else {
      setNotice({ kind: "conflict", source: result.source });
    }
  };

  // `ActionButton` would show a success for any answer, a refusal included, and
  // know nothing of ⌘S: both go through here. A second save while one runs is
  // dropped.
  const savingRef = useRef(false);
  const save = (): void => {
    if (!savable || savingRef.current) return;
    savingRef.current = true;
    setInFlight(draft);
    setSettled(null);
    submit(draft)
      .catch((error: unknown) => {
        // oxlint-disable-next-line no-console -- as `ActionButton`: the notice only shows its wording
        console.error("Unexpected error caught in EditableFile", error);
        setNotice({ kind: "invalid", error: errorToMessage(error) });
        setSettled("failed");
      })
      .finally(() => {
        savingRef.current = false;
        setInFlight(null);
      });
  };

  const columnClassName = [
    "gap-xs",
    fill ? "min-h-0 flex-1" : null,
    className ?? null,
  ]
    .filter((name) => name !== null)
    .join(" ");

  const editor =
    language === "markdown" ? (
      <MarkdownEditor
        aria-label={ariaLabel}
        lineNumbers={lineNumbers}
        fill={fill}
        value={draft}
        onSaveShortcut={save}
        onChange={edit}
      />
    ) : (
      <CodeEditor
        aria-label={ariaLabel}
        language={language}
        lineNumbers={lineNumbers}
        fill={fill}
        value={draft}
        cursor={cursor}
        onSaveShortcut={save}
        onChange={edit}
      />
    );

  const notices = (
    <>
      {notice.kind === "invalid" ? (
        <View role="alert">
          <ErrorMessage>{notice.error}</ErrorMessage>
        </View>
      ) : null}

      {notice.kind === "saved" && notice.warnings.length > 0 ? (
        <WarningMessage>
          <View className="gap-xxs">
            <Text className="font-body-bold text-sm">
              Saved, with{" "}
              {notice.warnings.length === 1 ? "a warning" : "warnings"}:
            </Text>
            {notice.warnings.map((warning) => (
              <Text key={warning} className="text-sm">
                {warning}
              </Text>
            ))}
          </View>
        </WarningMessage>
      ) : null}

      {notice.kind === "conflict" ? (
        <WarningMessage>
          <View className="gap-xs">
            <Text className="font-body-bold text-sm">
              The file changed on disk since it was opened.
            </Text>
            <Text className="text-sm">
              Reload to drop your edits and open what is on disk, or keep
              editing: the next save replaces what is on disk now.
            </Text>
          </View>
        </WarningMessage>
      ) : null}
    </>
  );

  const actions = (
    <>
      {notice.kind === "conflict" ? (
        <Button
          text="Reload"
          accent="neutral"
          variant="soft"
          onPress={() => {
            setBase(notice.source);
            setDraft(notice.source);
            setNotice({ kind: "none" });
          }}
        />
      ) : null}
      {notice.kind === "conflict" ? (
        <Button
          text="Keep editing"
          accent="neutral"
          variant="soft"
          onPress={() => {
            setBase(notice.source);
            setNotice({ kind: "none" });
          }}
        />
      ) : null}
      {dirty && notice.kind !== "conflict" ? (
        <Button
          text="Revert"
          accent="neutral"
          variant="soft"
          onPress={() => {
            edit(base);
          }}
        />
      ) : null}
      <Button
        expectedDurationMs={100}
        text="Save"
        accent="brand"
        disabled={!savable}
        state={inFlight === null ? (settled ?? undefined) : "loading"}
        onPress={save}
      />
    </>
  );

  const saved =
    notice.kind === "saved" && !dirty ? (
      <Text className="text-sm text-muted">Saved.</Text>
    ) : null;

  if (fill) {
    // the editor is the pane: the path and the save bar head it on the
    // screen's ground, the text sits on a surface of its own, no separator
    return (
      <View className={columnClassName}>
        <View className="flex-row flex-wrap items-center gap-xs">
          {path === undefined ? null : (
            <Code className="shrink text-sm">{path}</Code>
          )}
          {headerExtra}
          <View className="ml-auto flex-row flex-wrap items-center gap-xs">
            {saved}
            {actions}
          </View>
        </View>
        {notices}
        {/* p-0: `surface` pads by surface-md (p-xl); the editor insets itself */}
        <Box className="surface min-h-0 flex-1 overflow-hidden p-0">
          {renderView === undefined ? editor : renderView(draft)}
        </Box>
      </View>
    );
  }

  return (
    <View className={columnClassName}>
      {path === undefined ? null : (
        <Code className="max-w-full self-start text-sm">{path}</Code>
      )}
      {editor}
      {notices}
      <View className="flex-row flex-wrap items-center justify-end gap-xs">
        {saved === null ? null : <View className="mr-auto">{saved}</View>}
        {actions}
      </View>
    </View>
  );
}
