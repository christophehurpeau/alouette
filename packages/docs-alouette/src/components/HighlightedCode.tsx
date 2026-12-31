import { CodeBlock, type CodeBlockProps, Text } from "alouette";
import { highlightCode } from "alouette-editor";
import type { ReactNode } from "react";

export interface HighlightedCodeProps extends Pick<
  CodeBlockProps,
  "title" | "variant"
> {
  language?: string;
  children: string;
}

/** A `CodeBlock` in the colors of alouette's own editors. */
export function HighlightedCode({
  language,
  children,
  ...codeBlockProps
}: HighlightedCodeProps): ReactNode {
  return (
    <CodeBlock {...codeBlockProps}>
      {highlightCode(language, children)?.map(({ from, text, className }) => (
        <Text key={from} className={className ?? undefined}>
          {text}
        </Text>
      )) ?? children}
    </CodeBlock>
  );
}
