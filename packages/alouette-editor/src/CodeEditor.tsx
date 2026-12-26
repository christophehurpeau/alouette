import { twMerge } from "alouette";
import type { ReactNode } from "react";
import type { CodeEditorProps } from "./CodeEditor.shared";
import { MarkdownEditor } from "./MarkdownEditor";

export function CodeEditor({
  language,
  className,
  ...props
}: CodeEditorProps): ReactNode {
  return (
    <MarkdownEditor {...props} className={twMerge("font-mono", className)} />
  );
}
