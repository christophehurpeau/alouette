import { Code, Text } from "alouette";
import type { ReactNode } from "react";
import { use } from "react";
import { InlineLink } from "./InlineLink";
import { LinkedText } from "./LinkedText";
import { MarkdownContext } from "./MarkdownContext";
import type { MarkdownInline } from "./document/nodes";

export interface MarkdownInlinesProps {
  nodes: readonly MarkdownInline[];
  /** In a link, which holds no other link. */
  inLink?: boolean;
}

interface NodeProps<Type extends MarkdownInline["type"]> {
  node: Extract<MarkdownInline, { type: Type }>;
  inLink: boolean;
}

const webAddress = /^https?:\/\/\S+$/;

/** An address is often written as code: it is a link when it is all there is. */
function InlineCode({ node: { text }, inLink }: NodeProps<"code">): ReactNode {
  const { resolveLink, findLinks } = use(MarkdownContext);
  const found = inLink ? undefined : findLinks?.(text, "code")[0];
  const isAllFound = found?.start === 0 && found.end === text.length;
  let href = isAllFound ? found.href : null;
  if (href === null && !inLink && webAddress.test(text)) href = text;
  const link = href === null ? null : resolveLink(href);
  const code = <Code>{text}</Code>;
  return link === null ? code : <InlineLink link={link}>{code}</InlineLink>;
}

function InlineImage({ node, inLink }: NodeProps<"image">): ReactNode {
  const { resolveLink } = use(MarkdownContext);
  const text = node.alt === "" ? node.src : node.alt;
  const link = inLink ? null : resolveLink(node.src);
  return link === null ? text : <InlineLink link={link}>{text}</InlineLink>;
}

interface WrittenLinkProps {
  href: string;
  inLink: boolean;
  children: ReactNode;
}

function WrittenLink({ href, inLink, children }: WrittenLinkProps): ReactNode {
  const { resolveLink } = use(MarkdownContext);
  const link = inLink ? null : resolveLink(href);
  return link === null ? (
    children
  ) : (
    <InlineLink link={link}>{children}</InlineLink>
  );
}

/** The content of a `Text`. */
export function MarkdownInlines({
  nodes,
  inLink = false,
}: MarkdownInlinesProps): ReactNode {
  return nodes.map((node, index) => {
    const key = `${node.type}-${String(index)}`;
    switch (node.type) {
      case "text":
        return inLink ? node.text : <LinkedText key={key} text={node.text} />;
      case "code":
        return <InlineCode key={key} node={node} inLink={inLink} />;
      case "strong":
        return (
          <Text key={key} className="font-body-bold">
            <MarkdownInlines nodes={node.children} inLink={inLink} />
          </Text>
        );
      case "emphasis":
        return (
          <Text key={key} className="italic">
            <MarkdownInlines nodes={node.children} inLink={inLink} />
          </Text>
        );
      case "strikethrough":
        return (
          <Text key={key} className="line-through">
            <MarkdownInlines nodes={node.children} inLink={inLink} />
          </Text>
        );
      case "link":
        return (
          <WrittenLink key={key} href={node.href} inLink={inLink}>
            <MarkdownInlines inLink nodes={node.children} />
          </WrittenLink>
        );
      case "image":
        return <InlineImage key={key} node={node} inLink={inLink} />;
      case "lineBreak":
        return "\n";
      case "footnoteReference":
        return (
          <Text key={key} className="text-muted text-xs web:align-super">
            {node.number}
          </Text>
        );
      default:
        return null;
    }
  });
}
