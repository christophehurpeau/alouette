import {
  Link as RspressLink,
  getCustomMDXComponent,
} from "@rspress/core/theme-original";
import {
  BlockquoteFrame,
  Code,
  ExternalLinkText,
  LinkText,
  Paragraph,
  Separator,
  Text,
} from "alouette";
import { Children, Fragment, type ReactNode } from "react";
import { PageActions } from "./PageActions.tsx";
import { hrefOf } from "./hrefOf.ts";
import { useLinkPress } from "./usePageNavigation.ts";

interface ElementProps {
  children?: ReactNode;
}

interface HeadingProps extends ElementProps {
  id?: string;
}

interface LinkProps extends ElementProps {
  className?: string;
  href?: string;
}

/** Lets a long component name wrap between its words rather than in one. */
function withWordBreaks(children: ReactNode): ReactNode {
  return Children.map(children, (child) =>
    typeof child === "string"
      ? child.split(/(?<=[a-z])(?=[A-Z])/).map((word, index) => (
          <Fragment key={`${index}-${word}`}>
            {index === 0 ? null : <wbr />}
            {word}
          </Fragment>
        ))
      : child,
  );
}

// Plain elements where the document has a structure of its own (lists, tables),
// their text in a `Text`. A `Text` keeps the line breaks of its
// string, where markdown wraps its lines freely: `whitespace-normal`.
function H1({ id, children }: HeadingProps): ReactNode {
  return (
    <>
      <Text
        role="heading"
        aria-level={1}
        id={id}
        className="select-auto whitespace-normal font-heading-extrabold text-3xl"
      >
        {withWordBreaks(children)}
      </Text>
      <PageActions />
    </>
  );
}

function H2({ id, children }: HeadingProps): ReactNode {
  return (
    <Text
      role="heading"
      aria-level={2}
      id={id}
      className="mt-m select-auto scroll-mt-m whitespace-normal font-heading-bold text-xl"
    >
      {children}
    </Text>
  );
}

function H3({ id, children }: HeadingProps): ReactNode {
  return (
    <Text
      role="heading"
      aria-level={3}
      id={id}
      className="mt-xs select-auto scroll-mt-m whitespace-normal font-body-bold text-lg"
    >
      {children}
    </Text>
  );
}

function H4({ id, children }: HeadingProps): ReactNode {
  return (
    <Text
      role="heading"
      aria-level={4}
      id={id}
      className="select-auto scroll-mt-m whitespace-normal font-body-bold"
    >
      {children}
    </Text>
  );
}

function P({ children }: ElementProps): ReactNode {
  return <Paragraph className="whitespace-normal">{children}</Paragraph>;
}

function Strong({ children }: ElementProps): ReactNode {
  return <Text className="font-body-bold">{children}</Text>;
}

function Em({ children }: ElementProps): ReactNode {
  return <Text className="italic">{children}</Text>;
}

function Ul({ children }: ElementProps): ReactNode {
  return (
    <ul className="flex list-disc flex-col gap-xs pl-l marker:text-muted">
      {children}
    </ul>
  );
}

function Ol({ children }: ElementProps): ReactNode {
  return (
    <ol className="flex list-decimal flex-col gap-xs pl-l font-body text-base marker:text-muted">
      {children}
    </ol>
  );
}

function Li({ children }: ElementProps): ReactNode {
  return (
    <li>
      <Text className="select-auto whitespace-normal">{children}</Text>
    </li>
  );
}

function Blockquote({ children }: ElementProps): ReactNode {
  return <BlockquoteFrame>{children}</BlockquoteFrame>;
}

function Table({ children }: ElementProps): ReactNode {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">{children}</table>
    </div>
  );
}

function Th({ children }: ElementProps): ReactNode {
  return (
    <th className="border-b border-border-sharp py-xs pr-m text-left align-bottom last:pr-0">
      <Text className="font-body-bold text-sm">{children}</Text>
    </th>
  );
}

function Td({ children }: ElementProps): ReactNode {
  return (
    <td className="min-w-[120px] border-b border-border-muted py-xs pr-m align-top last:pr-0">
      <Text className="select-auto whitespace-normal text-sm">{children}</Text>
    </td>
  );
}

function InlineCode({ children, ...props }: ElementProps): ReactNode {
  // The code of a block, which the `pre` around it styles, is made of lines.
  if (typeof children !== "string") return <code {...props}>{children}</code>;
  return <Code className="wrap-break-word">{children}</Code>;
}

function A({ href = "", className, children }: LinkProps): ReactNode {
  const pressLink = useLinkPress();
  if (className?.includes("rp-header-anchor")) {
    return (
      <RspressLink aria-hidden tabIndex={-1} href={href} className={className}>
        {children}
      </RspressLink>
    );
  }
  if (/^https?:/.test(href)) {
    return <ExternalLinkText href={href} text={children} />;
  }
  return (
    <LinkText
      href={href.startsWith("#") ? href : hrefOf(href)}
      text={children}
      onPress={pressLink(href)}
    />
  );
}

/** Markdown drawn with alouette. The code blocks stay those of Rspress. */
export const mdxComponents = {
  ...getCustomMDXComponent(),
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  p: P,
  strong: Strong,
  em: Em,
  ul: Ul,
  ol: Ol,
  li: Li,
  blockquote: Blockquote,
  table: Table,
  th: Th,
  td: Td,
  hr: Separator,
  code: InlineCode,
  a: A,
};
