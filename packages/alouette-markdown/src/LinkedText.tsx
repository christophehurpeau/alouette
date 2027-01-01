import type { ReactNode } from "react";
import { use } from "react";
import { InlineLink } from "./InlineLink";
import { MarkdownContext } from "./MarkdownContext";

/** A plain text, and the links the app finds in it. */
export function LinkedText({ text }: { text: string }): ReactNode {
  const { resolveLink, findLinks } = use(MarkdownContext);
  const links = findLinks?.(text, "text") ?? [];
  if (links.length === 0) return text;
  return (
    <>
      {links.map(({ start, end, href }, index) => {
        const link = resolveLink(href);
        const label = text.slice(start, end);
        return [
          text.slice(links[index - 1]?.end ?? 0, start),
          link === null ? (
            label
          ) : (
            <InlineLink key={start} link={link}>
              {label}
            </InlineLink>
          ),
        ];
      })}
      {text.slice(links.at(-1)?.end)}
    </>
  );
}
