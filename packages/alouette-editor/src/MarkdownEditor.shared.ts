import type { EditorBaseProps } from "./editor.shared";

/** The names of the toolbar and of its buttons, without their shortcut. */
export interface MarkdownEditorLabels {
  toolbar: string;
  heading1: string;
  heading2: string;
  heading3: string;
  bulletList: string;
  numberedList: string;
  taskList: string;
  quote: string;
  codeBlock: string;
  bold: string;
  italic: string;
  strikethrough: string;
  inlineCode: string;
  link: string;
}

export interface MarkdownEditorProps extends EditorBaseProps {
  /** A few lines high when empty, for a comment rather than a document. */
  compact?: boolean;
  /** Completes `:shortcode:` emoji, inserted as the shortcode. */
  emoji?: boolean;
  /** Translates the toolbar. Defaults to English. */
  labels?: Partial<MarkdownEditorLabels>;
}
