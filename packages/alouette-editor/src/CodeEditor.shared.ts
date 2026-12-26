import type { CodeLanguage } from "./codeLanguage";
import type { EditorBaseProps } from "./editor.shared";

export interface CodeEditorProps extends EditorBaseProps {
  language: CodeLanguage;
}
