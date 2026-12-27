import { StableAccentScope, View } from "alouette";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { FormatToolbar } from "./FormatToolbar";
import type { MarkdownEditorProps } from "./MarkdownEditor.shared";
import { markdownExtensions } from "./codemirror/markdownExtensions";
import { editorAppearance, editorVariants } from "./editorVariants";
import { useCodeMirror } from "./useCodeMirror";

/**
 * Markdown edited as the text it is: styled in place, every marker left visible.
 * Nothing is parsed into a tree and serialized back, so what is saved is what
 * was typed, byte for byte.
 *
 * **Web only.** CodeMirror owns a DOM subtree, which react-native-web cannot
 * express, so it is mounted into a raw `div`. Native gets `EditorTextArea`.
 */
export function MarkdownEditor({
  className,
  compact = false,
  emoji = false,
  labels,
  renderToolbarActions,
  lineNumbers = false,
  fill = false,
  ...props
}: MarkdownEditorProps): ReactNode {
  const { readOnly = false, disabled = false, invalid = false } = props;
  const extensions = useMemo(
    () => markdownExtensions({ emoji, lineNumbers }),
    [emoji, lineNumbers],
  );
  const { hostRef, view, selectionAction } = useCodeMirror(props, extensions);
  const styles = editorVariants({
    appearance: editorAppearance({ fill, readOnly }),
    readOnly,
    disabled,
    compact,
    lineNumbers,
  });

  return (
    <View className={styles.column({ className })}>
      {readOnly ? null : (
        <FormatToolbar
          view={view}
          disabled={disabled}
          labels={labels}
          renderActions={renderToolbarActions}
          className={styles.toolbar()}
        />
      )}
      <StableAccentScope accent={invalid ? "danger" : undefined}>
        <div ref={hostRef} className={styles.frame()}>
          {selectionAction}
        </div>
      </StableAccentScope>
    </View>
  );
}
