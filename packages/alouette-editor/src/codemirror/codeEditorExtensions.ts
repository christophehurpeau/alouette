import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { yaml } from "@codemirror/lang-yaml";
import { bracketMatching, indentOnInput } from "@codemirror/language";
import {
  highlightSelectionMatches,
  search,
  searchKeymap,
} from "@codemirror/search";
import type { Extension } from "@codemirror/state";
import { EditorState } from "@codemirror/state";
import { EditorView, drawSelection, keymap } from "@codemirror/view";
import type { CodeLanguage } from "../codeLanguage";
import { codeHighlighting } from "./codeHighlight";
import {
  externalUpdate,
  lineNumberGutter,
  markdownLanguage,
} from "./extensions";

const languageExtensions: Record<CodeLanguage, () => Extension> = {
  css: () => css(),
  html: () => html(),
  javascript: () => javascript(),
  json: () => json(),
  jsx: () => javascript({ jsx: true }),
  markdown: () => markdownLanguage(),
  plain: () => [],
  tsx: () => javascript({ jsx: true, typescript: true }),
  typescript: () => javascript({ typescript: true }),
  yaml: () => yaml(),
};

const languageExtension = (language: CodeLanguage): Extension =>
  languageExtensions[language]();

/** Brackets and quotes are closed as typed in code, never in prose. */
const closesBrackets = (language: CodeLanguage): boolean =>
  language !== "markdown" && language !== "plain";

interface CodeEditorExtensionsOptions {
  language: CodeLanguage;
  readOnly: boolean;
  /** `lineNumberGutter` */
  lineNumbers: boolean;
  onChange: (value: string) => void;
}

/**
 * Plain code on the markdown editor's base: the same highlighting classes and
 * the same frame (`editor.css`), but no styling of the text in place —
 * the text is shown as it is. Chosen once at mount, like the markdown editor's:
 * a caller switching `language` or `readOnly` remounts by key.
 */
export const codeEditorExtensions = ({
  language,
  readOnly,
  lineNumbers,
  onChange,
}: CodeEditorExtensionsOptions): Extension[] => [
  ...(lineNumbers ? [lineNumberGutter] : []),
  languageExtension(language),
  codeHighlighting,
  EditorView.lineWrapping,
  drawSelection(),
  bracketMatching(),
  highlightSelectionMatches(),
  search({ top: true }),
  EditorState.readOnly.of(readOnly),
  EditorView.editable.of(!readOnly),
  ...(readOnly
    ? [keymap.of([...searchKeymap, ...defaultKeymap])]
    : [
        history(),
        indentOnInput(),
        ...(closesBrackets(language) ? [closeBrackets()] : []),
        keymap.of([
          ...closeBracketsKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...defaultKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          const typed = update.transactions.some(
            (transaction) =>
              transaction.docChanged &&
              transaction.annotation(externalUpdate) !== true,
          );
          if (typed) onChange(update.state.doc.toString());
        }),
      ]),
];
