import { LanguageDescription } from "@codemirror/language";
import { highlightTree, tagHighlighter } from "@lezer/highlight";
import { codeTokenStyles } from "./codemirror/codeHighlight";
import { codeLanguages } from "./codemirror/codeLanguages";
import type { CodeToken } from "./highlightCode.shared";

/** Full class literals, for tailwind to find them here. */
const tokenClasses: Record<string, string> = {
  "tok-comment": "italic text-(color:--editor-token-comment)",
  "tok-keyword": "text-(color:--editor-token-keyword)",
  "tok-operator": "text-(color:--editor-token-keyword)",
  "tok-string": "text-(color:--editor-token-string)",
  "tok-constant": "text-(color:--editor-token-constant)",
  "tok-property": "text-(color:--editor-token-property)",
  "tok-type": "text-(color:--editor-token-type)",
  "tok-function": "text-(color:--editor-token-function)",
  "tok-invalid":
    "underline decoration-wavy text-(color:--editor-token-invalid)",
};

const tokenHighlighter = tagHighlighter(
  codeTokenStyles.map(({ tag, class: name }) => ({ tag, class: name ?? "" })),
);

/**
 * A code block's text cut into tokens, with the editors' parsers and colors, so
 * that it reads the same rendered as edited. `null` for a language they do not
 * know: the block stays plain.
 */
export const highlightCode = (
  language: string | undefined,
  code: string,
): CodeToken[] | null => {
  if (language === undefined || language === "") return null;
  const parser = LanguageDescription.matchLanguageName(codeLanguages, language)
    ?.support?.language.parser;
  if (parser === undefined) return null;

  const tokens: CodeToken[] = [];
  let at = 0;
  highlightTree(parser.parse(code), tokenHighlighter, (from, to, classes) => {
    if (from > at) {
      tokens.push({ from: at, text: code.slice(at, from), className: null });
    }
    const role = classes.split(" ").find((name) => name in tokenClasses);
    tokens.push({
      from,
      text: code.slice(from, to),
      className: role === undefined ? null : (tokenClasses[role] ?? null),
    });
    at = to;
  });
  if (at < code.length) {
    tokens.push({ from: at, text: code.slice(at), className: null });
  }
  return tokens;
};
