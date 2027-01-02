import { CodeBlock, Text } from "alouette";
import { highlightCode } from "alouette-editor";
import type { ReactNode } from "react";

export function HighlightCodeExample(): ReactNode {
  const code = "const retries: number = 3; // per message";

  return (
    <CodeBlock>
      {highlightCode("ts", code)?.map(({ from, text, className }) => (
        <Text key={from} className={className ?? undefined}>
          {text}
        </Text>
      )) ?? code}
    </CodeBlock>
  );
}
