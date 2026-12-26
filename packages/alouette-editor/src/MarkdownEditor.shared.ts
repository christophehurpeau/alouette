import type { EditorAnnotationProps } from "./useEditorAnnotations";

export interface MarkdownEditorProps extends EditorAnnotationProps {
  value: string;
  /** omitted for a read-only editor */
  onChange?: (value: string) => void;
  readOnly?: boolean;
  "aria-label": string;
  /** on the column holding the toolbar and the editor, which stretches to fill it */
  className?: string;
  /** a few lines high when empty, for a comment rather than a file */
  compact?: boolean;
  /** completes GitHub's `:shortcode:` emoji */
  emoji?: boolean;
  /** read at mount, like `readOnly` */
  autoFocus?: boolean;
  /** numbers the lines in a gutter; read at mount, like `readOnly` */
  lineNumbers?: boolean;
  /**
   * Takes the height of its parent and scrolls inside, rather than growing
   * with its content for the page to scroll (`CodeEditor`'s `fill`).
   */
  fill?: boolean;
  /** ⌘S / Ctrl+S in the editor; unset, the key is the browser's */
  onSaveShortcut?: () => void;
}
