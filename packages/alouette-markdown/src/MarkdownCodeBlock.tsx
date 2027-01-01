import { CodeBlock, Text } from "alouette";
import type { ReactNode } from "react";
import { use, useMemo } from "react";
import { MarkdownContext } from "./MarkdownContext";
import type { MarkdownCodeNode } from "./document/nodes";

/** A longer code is plain, rather than slow to show. */
const maxHighlightedLength = 60_000;

export function MarkdownCodeBlock({
  node: { text, language, title },
}: {
  node: MarkdownCodeNode;
}): ReactNode {
  const { size, fitWidth, highlightCode } = use(MarkdownContext);
  const tokens = useMemo(
    () =>
      text.length > maxHighlightedLength
        ? null
        : (highlightCode?.(language, text) ?? null),
    [highlightCode, language, text],
  );

  return (
    <CodeBlock
      variant="flat"
      size={size}
      wrap={fitWidth}
      title={title ?? language}
    >
      {tokens === null
        ? text
        : tokens.map(({ text: token, className }, index) =>
            className === null ? (
              token
            ) : (
              <Text key={`token-${String(index)}`} className={className}>
                {token}
              </Text>
            ),
          )}
    </CodeBlock>
  );
}
