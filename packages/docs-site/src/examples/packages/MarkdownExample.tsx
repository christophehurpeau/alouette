import { Markdown } from "alouette-markdown";
import { type ReactNode, useState } from "react";

export function MarkdownExample(): ReactNode {
  const [text, setText] = useState(
    "The report is **ready**.\n\n- [x] Write it\n- [ ] Send it",
  );

  return <Markdown text={text} onTaskToggle={setText} />;
}
