import type {
  BlockNode,
  CalloutNode,
  InlineNode,
  ParseOptions,
  UrlTransform,
} from "@tanstack/markdown";
import { autolinksExtension } from "@tanstack/markdown/extensions/autolinks";
import { calloutsExtension } from "@tanstack/markdown/extensions/callouts";
import { streamingMarkdownExtension } from "@tanstack/markdown/extensions/streaming";
import { parseMarkdown } from "@tanstack/markdown/parser";
import { exceedsTableBudget } from "./exceedsTableBudget";
import {
  markHardBreaks,
  splitAtHardBreaks,
  withoutHardBreakMarks,
} from "./hardBreaks";
import type { MarkdownAlertNode, MarkdownBlock, MarkdownInline } from "./nodes";
import { alertKinds } from "./nodes";

export interface ParseBlocksOptions {
  /** Link definitions written elsewhere in the text, one per line. */
  definitions?: string;
  /** A line break in a paragraph is a space, unless two spaces precede it. */
  joinLines?: boolean;
  /** More text is coming: a block with no content yet is left out. */
  streaming?: boolean;
}

const scriptAddress = /^(?:javascript|vbscript):/i;
const embeddedAddress = /^data:/i;

/**
 * The app decides of every address but those which run or hold a page. Left to
 * itself, the parser empties the ones it does not know (`obsidian://`,
 * `queue.ts:12`).
 */
const refuseScripts: UrlTransform = (url, kind) => {
  // a browser skips them
  const address = url.replaceAll(/[\s\p{Cc}]/gu, "");
  const isRefused =
    scriptAddress.test(address) ||
    (kind === "link" && embeddedAddress.test(address));
  return isRefused ? null : withoutHardBreakMarks(url);
};

const parserOptions: ParseOptions = {
  urlTransform: refuseScripts,
  headingIds: false,
  frontmatter: false,
  extensions: [autolinksExtension(), calloutsExtension()],
};

const streamingParserOptions: ParseOptions = {
  ...parserOptions,
  extensions: [
    ...(parserOptions.extensions ?? []),
    streamingMarkdownExtension(),
  ],
};

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

const toAlert = (
  { kind: name, title: parsedTitle }: CalloutNode,
  children: MarkdownBlock[],
): MarkdownAlertNode => {
  const title = withoutHardBreakMarks(parsedTitle);
  const kind = alertKinds.find((known) => known === name);
  if (kind === undefined) return { type: "alert", kind: null, title, children };
  // the parser names it after its kind when it has no title
  const hasTitle = title !== capitalize(kind);
  return { type: "alert", kind, title: hasTitle ? title : null, children };
};

/** For one text: it numbers the tasks as it meets them. */
const createConverter = (joinLines: boolean) => {
  let taskCount = 0;

  const toTexts = (value: string): MarkdownInline[] => {
    if (!joinLines) return [{ type: "text", text: value }];
    return splitAtHardBreaks(value).flatMap((text, index): MarkdownInline[] => [
      ...(index === 0 ? [] : [{ type: "lineBreak" } as const]),
      ...(text === "" ? [] : [{ type: "text", text } as const]),
    ]);
  };

  const toInlines = (nodes: readonly InlineNode[]): MarkdownInline[] =>
    nodes.flatMap((node): MarkdownInline[] => {
      switch (node.type) {
        case "text":
          return toTexts(node.value);
        case "inlineCode":
          return [{ type: "code", text: withoutHardBreakMarks(node.value) }];
        case "strong":
        case "emphasis":
          return [{ type: node.type, children: toInlines(node.children) }];
        case "strike":
          return [
            { type: "strikethrough", children: toInlines(node.children) },
          ];
        case "link":
          return [
            {
              type: "link",
              href: node.href,
              children: toInlines(node.children),
            },
          ];
        case "image":
          return [
            {
              type: "image",
              src: node.src,
              alt: withoutHardBreakMarks(node.alt),
            },
          ];
        case "break":
          return [{ type: "lineBreak" }];
        case "footnoteReference":
          return [{ type: "footnoteReference", number: node.number }];
        // only with options or extensions which are not used here
        case "inlineHtml":
        case "inlineComponent":
        default:
          return [];
      }
    });

  const toBlocks = (nodes: readonly BlockNode[]): MarkdownBlock[] =>
    nodes.flatMap((node): MarkdownBlock[] => {
      switch (node.type) {
        case "paragraph":
          return [{ type: "paragraph", children: toInlines(node.children) }];
        case "heading":
          return [
            {
              type: "heading",
              depth: node.depth,
              children: toInlines(node.children),
            },
          ];
        case "code":
          return [
            {
              type: "code",
              text: withoutHardBreakMarks(node.value),
              language: node.lang,
              title: node.title,
            },
          ];
        case "list":
          return [
            {
              type: "list",
              start: node.ordered ? (node.start ?? 1) : null,
              loose: node.loose === true,
              items: node.items.map(({ checked, children }) => ({
                task:
                  checked === undefined
                    ? null
                    : { index: taskCount++, checked },
                children: toBlocks(children),
              })),
            },
          ];
        case "table":
          return [
            {
              type: "table",
              align: node.align,
              header: node.header.map(({ children }) => toInlines(children)),
              rows: node.rows.map((row) =>
                row.map(({ children }) => toInlines(children)),
              ),
            },
          ];
        case "blockquote":
          return [{ type: "quote", children: toBlocks(node.children) }];
        case "callout":
          return [toAlert(node, toBlocks(node.children))];
        case "thematicBreak":
          return [{ type: "separator" }];
        case "footnotes":
          return [
            {
              type: "footnotes",
              items: node.items.map(({ number, children }) => ({
                number,
                children: toBlocks(children),
              })),
            },
          ];
        // only with options or extensions which are not used here
        case "html":
        case "component":
        default:
          return [];
      }
    });

  return toBlocks;
};

/** `null` for a text whose tables are too large to be drawn. */
export const parseBlocks = (
  source: string,
  { definitions = "", joinLines = false, streaming }: ParseBlocksOptions = {},
): MarkdownBlock[] | null => {
  if (exceedsTableBudget(source)) return null;
  const text = joinLines ? markHardBreaks(source) : source;
  // before the text: after it, they would be in a code block not closed yet
  const { children } = parseMarkdown(
    definitions === "" ? text : `${definitions}\n\n${text}`,
    streaming ? streamingParserOptions : parserOptions,
  );
  return createConverter(joinLines)(children);
};
