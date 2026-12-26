import { StableAccentScope, View } from "alouette";
import type { ReactNode } from "react";
import { useMemo } from "react";
import type { CodeEditorProps } from "./CodeEditor.shared";
import { codeExtensions } from "./codemirror/codeExtensions";
import { editorAppearance, editorVariants } from "./editorVariants";
import { useCodeMirror } from "./useCodeMirror";

/**
 * Code in CodeMirror: highlighted, its brackets closed as typed. Markdown is
 * shown as it is; `MarkdownEditor` is the one styling it.
 *
 * **Web only**, for the reason `MarkdownEditor` gives.
 */
export function CodeEditor({
  language,
  className,
  lineNumbers = false,
  fill = false,
  ...props
}: CodeEditorProps): ReactNode {
  const { readOnly = false, disabled = false, invalid = false } = props;
  const extensions = useMemo(
    () => codeExtensions({ language, lineNumbers }),
    [language, lineNumbers],
  );
  const { hostRef, selectionAction } = useCodeMirror(props, extensions);
  const styles = editorVariants({
    code: true,
    appearance: editorAppearance({ fill, readOnly }),
    readOnly,
    disabled,
    lineNumbers,
  });

  return (
    <View className={styles.column({ className })}>
      <StableAccentScope accent={invalid ? "danger" : undefined}>
        <div ref={hostRef} className={styles.frame()}>
          {selectionAction}
        </div>
      </StableAccentScope>
    </View>
  );
}
