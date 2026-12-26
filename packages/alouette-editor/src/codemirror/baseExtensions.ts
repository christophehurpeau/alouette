import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
  highlightSelectionMatches,
  search,
  searchKeymap,
} from "@codemirror/search";
import type { Extension, Text } from "@codemirror/state";
import { Annotation, Prec } from "@codemirror/state";
import {
  EditorView,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { codeHighlighting } from "./codeHighlight";

/**
 * What both editors share. It comes after the extensions of the language, whose
 * key bindings then win over the default ones.
 */
export const baseExtensions: Extension = [
  history(),
  codeHighlighting,
  EditorView.lineWrapping,
  highlightSelectionMatches(),
  search({ top: true }),
  keymap.of([...searchKeymap, ...historyKeymap, ...defaultKeymap]),
];

/** Numbers the lines, the current one marked. */
export const lineNumberGutter: Extension = [
  lineNumbers(),
  highlightActiveLineGutter(),
];

/**
 * ⌘S / Ctrl+S saves, ahead of every other binding. `run` answers whether it
 * handled the key: true keeps the browser's own Save Page dialog from opening,
 * false (no save wired) lets it through.
 */
export const saveShortcut = (run: () => boolean): Extension =>
  Prec.highest(keymap.of([{ key: "Mod-s", run }]));

/**
 * Marks a change that came from the caller's `value` rather than from typing,
 * so it is not reported back through `onChange`.
 */
export const externalUpdate = Annotation.define<boolean>();

export const reportTyping = (onType: (doc: Text) => void): Extension =>
  EditorView.updateListener.of((update) => {
    const typed = update.transactions.some(
      (transaction) =>
        transaction.docChanged &&
        transaction.annotation(externalUpdate) !== true,
    );
    if (typed) onType(update.state.doc);
  });
