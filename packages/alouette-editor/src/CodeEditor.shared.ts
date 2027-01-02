import type { CodeLanguage } from "./codeLanguage";
import type { EditorBaseProps } from "./editor.shared";

export interface CodeEditorProps extends EditorBaseProps {
  /**
   * Highlights the text; `codeLanguageOfPath` gives the one of a file. `plain`
   * has no grammar.
   */
  language: CodeLanguage;
}
