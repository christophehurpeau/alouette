import {
  BlockquoteFrame,
  Code,
  ExternalLinkText,
  Paragraph,
  Separator,
  Text,
  View,
} from "alouette";
import type { MDXComponents } from "mdx/types";
import { type ReactNode, isValidElement } from "react";
import { HighlightedCode } from "./components/HighlightedCode.tsx";

interface CodeElementProps {
  className?: string;
  children?: ReactNode;
}

interface PreProps {
  children?: ReactNode;
}

/** A fenced block: markdown nests its `code` in a `pre`, with the language as a class. */
function Pre({ children }: PreProps): ReactNode {
  if (!isValidElement<CodeElementProps>(children)) return null;
  const { className, children: code } = children.props;

  return (
    <HighlightedCode language={/language-(\w+)/.exec(className ?? "")?.[1]}>
      {typeof code === "string" ? code.trimEnd() : ""}
    </HighlightedCode>
  );
}

interface LinkProps {
  href?: string;
  children?: ReactNode;
}

function Link({ href, children }: LinkProps): ReactNode {
  // A link between markdown files (a skill pointing at another one) has no
  // page here yet: it stays text.
  if (!href?.startsWith("http")) return <Text>{children}</Text>;
  return <ExternalLinkText href={href} text={children} icon={null} />;
}

/**
 * Markdown rendered with alouette: every page, and every skill, is a screen of
 * the design system it documents.
 *
 * A `Text` keeps the line breaks of its string (`pre-wrap` on web), where
 * markdown wraps its source lines freely: prose collapses them with
 * `web:whitespace-normal`, as HTML does.
 */
export const mdxComponents: MDXComponents = {
  h1: ({ children }) => (
    <Text
      role="heading"
      aria-level={1}
      className="web:whitespace-normal font-heading-extrabold text-3xl"
    >
      {children}
    </Text>
  ),
  h2: ({ children }) => (
    <Text
      role="heading"
      aria-level={2}
      className="web:whitespace-normal mt-m font-heading-bold text-xl"
    >
      {children}
    </Text>
  ),
  h3: ({ children }) => (
    <Text
      role="heading"
      aria-level={3}
      className="web:whitespace-normal mt-xs font-heading-bold text-lg"
    >
      {children}
    </Text>
  ),
  p: ({ children }) => (
    <Paragraph className="web:whitespace-normal">{children}</Paragraph>
  ),
  a: Link,
  code: ({ children }) => <Code>{children}</Code>,
  pre: Pre,
  strong: ({ children }) => <Text className="font-body-bold">{children}</Text>,
  em: ({ children }) => <Text className="italic">{children}</Text>,
  ul: ({ children }) => (
    <View role="list" className="gap-xs">
      {children}
    </View>
  ),
  ol: ({ children }) => (
    <View role="list" className="gap-xs">
      {children}
    </View>
  ),
  li: ({ children }) => (
    <View role="listitem" className="flex-row gap-xs">
      <Text className="text-muted">•</Text>
      <Text className="web:whitespace-normal shrink select-auto">
        {children}
      </Text>
    </View>
  ),
  blockquote: ({ children }) => <BlockquoteFrame>{children}</BlockquoteFrame>,
  hr: () => <Separator />,
  // alouette has no table: plain elements, their text in a `Text`.
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-muted py-xs pr-m text-left align-top">
      <Text className="font-body-bold text-sm">{children}</Text>
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-muted py-xs pr-m align-top">
      <Text className="web:whitespace-normal text-sm">{children}</Text>
    </td>
  ),
};
