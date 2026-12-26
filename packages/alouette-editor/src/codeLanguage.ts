export type CodeLanguage =
  | "css"
  | "html"
  | "javascript"
  | "json"
  | "jsx"
  | "markdown"
  /** no grammar: the text as it is, for any extension not listed */
  | "plain"
  | "tsx"
  | "typescript"
  | "yaml";

const languageByExtension: Record<string, CodeLanguage> = {
  cjs: "javascript",
  css: "css",
  cts: "typescript",
  htm: "html",
  html: "html",
  js: "javascript",
  json: "json",
  jsonc: "json",
  jsx: "jsx",
  markdown: "markdown",
  md: "markdown",
  mdx: "markdown",
  mjs: "javascript",
  mts: "typescript",
  ts: "typescript",
  tsx: "tsx",
  yaml: "yaml",
  yml: "yaml",
};

/** The language a file is edited in, by its extension; `plain` for any other. */
export const codeLanguageOfPath = (path: string): CodeLanguage => {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return "plain";
  return languageByExtension[name.slice(dot + 1).toLowerCase()] ?? "plain";
};
