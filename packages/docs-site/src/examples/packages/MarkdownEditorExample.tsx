import { MarkdownEditor } from "alouette-editor";
import { type ReactNode, useState } from "react";

export function MarkdownEditorExample(): ReactNode {
  const [comment, setComment] = useState("Looks good, **except** the title.");

  return (
    <MarkdownEditor
      compact
      aria-label="Comment"
      value={comment}
      onChange={setComment}
    />
  );
}
