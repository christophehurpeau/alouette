import { EditorView } from "@codemirror/view";
import { View } from "alouette";
import type { ReactNode } from "react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { CodeEditorProps } from "./CodeEditor.shared";
import { EditorInkScope } from "./EditorInkScope";
import { codeEditorExtensions } from "./codemirror/codeEditorExtensions";
import {
  changeBetween,
  externalUpdate,
  saveShortcut,
} from "./codemirror/extensions";
import { setHighlights } from "./codemirror/highlights";
import { editorFrameClasses } from "./editorFrame";
import {
  useEditorAnnotations,
  useHighlightsValue,
} from "./useEditorAnnotations";

/**
 * Code, or markdown shown as it is, in CodeMirror, on the markdown
 * editor's base and theme. **Web only**, mounted into a raw `div` for the
 * reason `MarkdownEditor` gives; `CodeEditor.tsx` is the native fallback. `readOnly` and `language` are read at mount: remount by key to
 * change them. A `value` that changes under a mounted editor is applied as one
 * change and not reported back through `onChange`.
 */
export function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  "aria-label": ariaLabel,
  className,
  autoFocus = false,
  cursor = null,
  lineNumbers = false,
  fill = false,
  onSaveShortcut,
  ...annotationProps
}: CodeEditorProps): ReactNode {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  // the view as state too, for the annotations to attach to once it exists
  const [mountedView, setMountedView] = useState<EditorView | null>(null);
  const highlightsValue = useHighlightsValue(annotationProps);
  const emitChange = useEffectEvent((next: string) => onChange?.(next));
  const emitSave = useEffectEvent((): boolean => {
    if (onSaveShortcut === undefined) return false;
    onSaveShortcut();
    return true;
  });
  const readValue = useEffectEvent(() => value);
  const autoFocusRef = useRef(autoFocus);

  useEffect(() => {
    const host = hostRef.current;
    if (host === null) return undefined;
    const view = new EditorView({
      parent: host,
      // see MarkdownEditor: the selection lives in the host's own tree
      root: host.getRootNode() as Document | ShadowRoot,
      doc: readValue(),
      extensions: [
        codeEditorExtensions({
          language,
          readOnly,
          lineNumbers,
          onChange: (next) => {
            emitChange(next);
          },
        }),
        saveShortcut(() => emitSave()),
        EditorView.contentAttributes.of({ "aria-label": ariaLabel }),
      ],
    });
    viewRef.current = view;
    setMountedView(view);
    if (autoFocusRef.current) view.focus();
    return () => {
      setMountedView(null);
      view.destroy();
      viewRef.current = null;
    };
  }, [language, readOnly, lineNumbers, ariaLabel]);

  useEffect(() => {
    const view = viewRef.current;
    if (view === null) return;
    const changes = changeBetween(view.state.doc.toString(), value);
    if (changes === null) return;
    view.dispatch({
      changes,
      annotations: externalUpdate.of(true),
      effects: setHighlights.of(highlightsValue),
    });
  }, [value, highlightsValue]);

  const selectionAction = useEditorAnnotations(
    annotationProps,
    highlightsValue,
    mountedView,
  );

  const readCursor = useEffectEvent(() => cursor);
  useEffect(() => {
    const view = viewRef.current;
    const offset = readCursor();
    if (view === null || offset === null) return;
    view.dispatch({
      selection: { anchor: Math.min(offset, view.state.doc.length) },
      scrollIntoView: true,
    });
    view.focus();
  }, [cursor, language, readOnly, lineNumbers, ariaLabel]);

  const columnClassName = fill
    ? `min-h-0 flex-1${className === undefined ? "" : ` ${className}`}`
    : className;

  return (
    <View className={columnClassName}>
      <EditorInkScope>
        <div
          ref={hostRef}
          className={editorFrameClasses({ code: true, readOnly, fill })}
        >
          {selectionAction}
        </div>
      </EditorInkScope>
    </View>
  );
}
