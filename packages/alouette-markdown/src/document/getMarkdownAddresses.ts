import type { MarkdownBlock, MarkdownInline } from "./nodes";
import { parseBlocks } from "./parseBlocks";

export interface MarkdownAddresses {
  links: string[];
  images: string[];
  /** Each inline `code`, often the name of a file. */
  codes: string[];
}

const collectFromInlines = (
  nodes: readonly MarkdownInline[],
  addresses: MarkdownAddresses,
): void => {
  for (const node of nodes) {
    if (node.type === "link") addresses.links.push(node.href);
    if (node.type === "image") addresses.images.push(node.src);
    if (node.type === "code") addresses.codes.push(node.text);
    if ("children" in node) collectFromInlines(node.children, addresses);
  }
};

const collectFromBlocks = (
  nodes: readonly MarkdownBlock[],
  addresses: MarkdownAddresses,
): void => {
  for (const node of nodes) {
    switch (node.type) {
      case "paragraph":
      case "heading":
        collectFromInlines(node.children, addresses);
        break;
      case "list":
      case "footnotes":
        for (const { children } of node.items) {
          collectFromBlocks(children, addresses);
        }
        break;
      case "table":
        for (const cell of [node.header, ...node.rows].flat()) {
          collectFromInlines(cell, addresses);
        }
        break;
      case "quote":
      case "alert":
        collectFromBlocks(node.children, addresses);
        break;
      case "code":
      case "separator":
      default:
        break;
    }
  }
};

/** What a markdown text points at, in the order it is written. */
export const getMarkdownAddresses = (text: string): MarkdownAddresses => {
  const addresses: MarkdownAddresses = { links: [], images: [], codes: [] };
  collectFromBlocks(parseBlocks(text) ?? [], addresses);
  return addresses;
};
