import type { Extension, Text } from "@codemirror/state";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView, drawSelection } from "@codemirror/view";
import {
  animationDurationsMs,
  useCurrentMode,
  useReducedMotion,
} from "alouette";
import type { ReactNode, RefObject } from "react";
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  baseExtensions,
  externalUpdate,
  reportTyping,
  saveShortcut,
} from "./codemirror/baseExtensions";
import { changeBetween } from "./codemirror/changeBetween";
import { comparison } from "./codemirror/comparison";
import { setHighlights } from "./codemirror/highlights";
import {
  lineBreakOf,
  withLineBreaks,
  withoutCarriageReturns,
} from "./codemirror/lineBreaks";
import type { ValueEcho } from "./codemirror/valueEcho";
import { createValueEcho } from "./codemirror/valueEcho";
import type { EditorBaseProps } from "./editor.shared";
import {
  useEditorAnnotations,
  useHighlightsValue,
} from "./useEditorAnnotations";

type EditorAttributes = Record<string, string | undefined>;

const definedAttributes = (
  attributes: EditorAttributes,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(attributes).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    ),
  );

/** What the props choose, replaced in the live view when they change. */
const configuration = new Compartment();
/** Apart: its state is only read when it is added, so it is taken out and put back. */
const comparisonConfiguration = new Compartment();

interface UseCodeMirrorResult {
  /** On the element CodeMirror is mounted in. */
  hostRef: RefObject<HTMLDivElement | null>;
  /** `null` until it is mounted. */
  view: EditorView | null;
  /** The bubble of `renderSelectionAction`, to render inside the host. */
  selectionAction: ReactNode;
}

/**
 * The CodeMirror view behind an editor's props. One view lives as long as the
 * component: a prop that changes reconfigures it, so the focus, the selection
 * and the undo history survive.
 *
 * `extensions` are the language's, memoized by the caller.
 */
export function useCodeMirror(
  {
    value,
    onChange,
    onBlur,
    readOnly = false,
    disabled = false,
    invalid = false,
    autoFocus = false,
    cursor = null,
    compareTo,
    onSaveShortcut,
    ref,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-required": ariaRequired = false,
    ...annotationProps
  }: EditorBaseProps,
  extensions: Extension,
): UseCodeMirrorResult {
  const hostRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<EditorView | null>(null);
  const mode = useCurrentMode();
  const reducedMotion = useReducedMotion();
  const highlightsValue = useHighlightsValue(annotationProps);

  const locked = readOnly || disabled;
  const configured = useMemo<Extension>(
    () => [
      extensions,
      EditorState.readOnly.of(locked),
      EditorView.editable.of(!locked),
      EditorView.darkTheme.of(mode === "dark"),
      drawSelection({
        cursorBlinkRate: reducedMotion ? 0 : animationDurationsMs.caret,
      }),
      EditorView.contentAttributes.of(
        definedAttributes({
          "aria-label": ariaLabel,
          "aria-labelledby": ariaLabelledby,
          "aria-describedby": ariaDescribedby,
          "aria-required": ariaRequired ? "true" : undefined,
          "aria-invalid": invalid ? "true" : undefined,
          "aria-disabled": disabled ? "true" : undefined,
          // not contenteditable, hence not focusable by itself: the keyboard
          // still has to reach the text to scroll and search it
          tabindex: readOnly && !disabled ? "0" : undefined,
        }),
      ),
    ],
    [
      extensions,
      locked,
      readOnly,
      disabled,
      invalid,
      mode,
      reducedMotion,
      ariaLabel,
      ariaLabelledby,
      ariaDescribedby,
      ariaRequired,
    ],
  );

  const text = useMemo(() => withoutCarriageReturns(value), [value]);
  const echoRef = useRef<ValueEcho | null>(null);
  const emitChange = useEffectEvent((doc: Text) => {
    echoRef.current?.reported(doc);
    onChange?.(withLineBreaks(doc.toString(), lineBreakOf(value)));
  });
  const emitBlur = useEffectEvent(() => onBlur?.());
  const emitSave = useEffectEvent((): boolean => {
    if (onSaveShortcut === undefined) return false;
    onSaveShortcut();
    return true;
  });
  const readInitial = useEffectEvent(() => ({ text, configured, autoFocus }));

  useEffect(() => {
    const host = hostRef.current;
    if (host === null) return undefined;
    const initial = readInitial();
    echoRef.current = createValueEcho(initial.text);
    const created = new EditorView({
      parent: host,
      // CodeMirror finds its root through `assignedSlot`: slotted into a shadow
      // root, it would read its selection there, where light DOM nodes are not
      // seen. The selection lives in the host's own tree.
      root: host.getRootNode() as Document | ShadowRoot,
      doc: initial.text,
      extensions: [
        saveShortcut(() => emitSave()),
        configuration.of(initial.configured),
        comparisonConfiguration.of([]),
        baseExtensions,
        reportTyping((doc) => {
          emitChange(doc);
        }),
        EditorView.domEventHandlers({
          blur: () => {
            emitBlur();
          },
        }),
      ],
    });
    setView(created);
    if (initial.autoFocus) created.focus();
    return () => {
      setView(null);
      created.destroy();
    };
  }, []);

  useEffect(() => {
    view?.dispatch({ effects: configuration.reconfigure(configured) });
  }, [view, configured]);

  useEffect(() => {
    if (view === null || echoRef.current?.isFromApp(text) !== true) return;
    const changes = changeBetween(view.state.doc.toString(), text);
    if (changes === null) return;
    view.dispatch({
      changes,
      annotations: externalUpdate.of(true),
      effects: setHighlights.of(highlightsValue),
    });
  }, [view, text, highlightsValue]);

  // after the effect applying `value`, for the unchanged lines to be folded by it
  useEffect(() => {
    if (view === null || compareTo === undefined) return undefined;
    const compare = (extension: Extension): void => {
      view.dispatch({
        effects: comparisonConfiguration.reconfigure(extension),
      });
    };
    compare(comparison(withoutCarriageReturns(compareTo)));
    return () => {
      compare([]);
    };
  }, [view, compareTo]);

  // after the effect applying `value`, whose offsets the highlights are in
  const selectionAction = useEditorAnnotations(
    annotationProps,
    highlightsValue,
    view,
  );

  useEffect(() => {
    if (view === null || cursor === null) return;
    view.dispatch({
      selection: { anchor: Math.min(cursor, view.state.doc.length) },
      scrollIntoView: true,
    });
    view.focus();
  }, [view, cursor]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        view?.focus();
      },
    }),
    [view],
  );

  return { hostRef, view, selectionAction };
}
