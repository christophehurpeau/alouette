import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { yaml } from "@codemirror/lang-yaml";
import { LanguageDescription } from "@codemirror/language";

/**
 * Bundled statically: `lang-markdown` already depends on `lang-html`, which
 * brings `lang-javascript` and `lang-css`, so only json and yaml add weight.
 */
export const codeLanguages = [
  LanguageDescription.of({
    name: "typescript",
    alias: ["ts"],
    support: javascript({ typescript: true }),
  }),
  LanguageDescription.of({
    name: "tsx",
    support: javascript({ typescript: true, jsx: true }),
  }),
  LanguageDescription.of({
    name: "javascript",
    alias: ["js", "mjs", "cjs"],
    support: javascript(),
  }),
  LanguageDescription.of({ name: "jsx", support: javascript({ jsx: true }) }),
  LanguageDescription.of({ name: "json", support: json() }),
  LanguageDescription.of({ name: "html", support: html() }),
  LanguageDescription.of({ name: "css", support: css() }),
  LanguageDescription.of({ name: "yaml", alias: ["yml"], support: yaml() }),
];
