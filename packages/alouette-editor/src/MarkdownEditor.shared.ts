import type { ReactNode } from "react";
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

/** What `renderToolbarActions` is given to act on the editor. */
export interface MarkdownEditorToolbarContext {
  /** The editor is disabled, and so are the toolbar's own buttons. */
  disabled: boolean;
  /**
   * Inserts `text` on lines of its own at the cursor, as typing would: reported
   * by `onChange` and undone in one step. The editor takes the focus back.
   */
  insertBlock: (text: string) => void;
}

export interface MarkdownEditorProps extends EditorBaseProps {
  /** A few lines high when empty, for a comment rather than a document. */
  compact?: boolean;
  /** Completes `:shortcode:` emoji, inserted as the shortcode. */
  emoji?: boolean;
  /** Translates the toolbar. Defaults to English. */
  labels?: Partial<MarkdownEditorLabels>;
  /**
   * The app's own buttons, at the end of the toolbar: `TooltipIconButton`s with
   * `variant="soft" size="sm"`, as the others. Web only: native has no toolbar.
   */
  renderToolbarActions?: (context: MarkdownEditorToolbarContext) => ReactNode;
}
