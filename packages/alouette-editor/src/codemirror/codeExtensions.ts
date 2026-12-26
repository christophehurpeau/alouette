import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { yaml } from "@codemirror/lang-yaml";
import { bracketMatching, indentOnInput } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import type { CodeLanguage } from "../codeLanguage";
import { lineNumberGutter } from "./baseExtensions";
import { markdownLanguage } from "./markdownExtensions";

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

/** Brackets and quotes are closed as typed in code, never in prose. */
const closesBrackets = (language: CodeLanguage): boolean =>
  language !== "markdown" && language !== "plain";

interface CodeExtensionsOptions {
  language: CodeLanguage;
  lineNumbers: boolean;
}

export const codeExtensions = ({
  language,
  lineNumbers,
}: CodeExtensionsOptions): Extension => [
  lineNumbers ? lineNumberGutter : [],
  languageExtensions[language](),
  bracketMatching(),
  indentOnInput(),
  closesBrackets(language)
    ? [closeBrackets(), keymap.of(closeBracketsKeymap)]
    : [],
];
