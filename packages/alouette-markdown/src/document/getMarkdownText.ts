import type { MarkdownLabels } from "../defaultMarkdownLabels";
import { defaultMarkdownLabels } from "../defaultMarkdownLabels";
import type { MarkdownAlertNode, MarkdownBlock, MarkdownInline } from "./nodes";
import { parseBlocks } from "./parseBlocks";

export const getInlineText = (nodes: readonly MarkdownInline[]): string =>
  nodes
    .map((node) => {
      switch (node.type) {
        case "text":
        case "code":
          return node.text;
        case "image":
          // its address is what is shown of it
          return node.alt === "" ? node.src : node.alt;
        case "lineBreak":
          return "\n";
        case "footnoteReference":
          return "";
        case "emphasis":
        case "link":
        case "strikethrough":
        case "strong":
        default:
          return getInlineText(node.children);
      }
    })
    .join("");

export const getAlertTitle = (
  alert: MarkdownAlertNode,
  labels: MarkdownLabels,
): string =>
  alert.kind === null ? alert.title : (alert.title ?? labels[alert.kind]);

export const getBlocksText = (nodes: readonly MarkdownBlock[]): string =>
  nodes
    .flatMap((node): string[] => {
      switch (node.type) {
        case "paragraph":
        case "heading":
          return [getInlineText(node.children)];
        case "code":
          return [node.title ?? node.language ?? "", node.text].filter(Boolean);
        case "list":
        case "footnotes":
          return node.items.map(({ children }) => getBlocksText(children));
        case "table":
          return [node.header, ...node.rows].map((row) =>
            row.map(getInlineText).join("\t"),
          );
        case "quote":
          return [getBlocksText(node.children)];
        case "alert":
          return [
            getAlertTitle(node, defaultMarkdownLabels),
            getBlocksText(node.children),
          ];
        case "separator":
        default:
          return [];
      }
    })
    .join("\n");

/**
 * The words `Markdown` shows of a text, without its markup: for a search, a
 * preview on one line, a notification. They include the title of a code block,
 * or its language, and the address of an image which has no text.
 */
export const getMarkdownText = (text: string): string => {
  const blocks = parseBlocks(text);
  return blocks === null ? text : getBlocksText(blocks);
};
