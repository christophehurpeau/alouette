import type { MarkdownInline } from "./document/nodes";

export interface ShownImage {
  node: Extract<MarkdownInline, { type: "image" }>;
  /** Where it is loaded from. */
  url: string;
  /** The link it is in. */
  href: string | null;
}

export type ParagraphPart =
  | { type: "images"; images: ShownImage[] }
  | { type: "text"; nodes: MarkdownInline[] };

type ResolveImage = (src: string) => string | null;

const isBlank = (node: MarkdownInline): boolean =>
  node.type === "lineBreak" ||
  (node.type === "text" && node.text.trim() === "");

/** The images a node is made of, `null` when it holds anything else. */
const getShownImages = (
  node: MarkdownInline,
  resolveImage: ResolveImage,
  href: string | null = null,
): ShownImage[] | null => {
  if (node.type === "image") {
    const url = resolveImage(node.src);
    return url === null ? null : [{ node, url, href }];
  }
  if (node.type !== "link") return null;
  const images: ShownImage[] = [];
  for (const child of node.children) {
    if (isBlank(child)) continue;
    const shown = getShownImages(child, resolveImage, node.href);
    if (shown === null) return null;
    images.push(...shown);
  }
  return images.length === 0 ? null : images;
};

/** No space is left at the edge of a text cut by an image. */
const trimEdge = (
  nodes: MarkdownInline[],
  edge: "end" | "start",
): MarkdownInline[] => {
  const index = edge === "start" ? 0 : nodes.length - 1;
  const node = nodes[index];
  if (node?.type !== "text") return nodes;
  const text = edge === "start" ? node.text.trimStart() : node.text.trimEnd();
  return nodes.map((other) => (other === node ? { ...node, text } : other));
};

/**
 * Cuts a paragraph around the images to show: an image is a box, which no text
 * can hold on web. Those which follow each other, as badges do, are together.
 */
export const groupShownImages = (
  nodes: readonly MarkdownInline[],
  resolveImage: ResolveImage | undefined,
): ParagraphPart[] => {
  if (resolveImage === undefined) return [{ type: "text", nodes: [...nodes] }];
  const parts: ParagraphPart[] = [];
  for (const node of nodes) {
    const last = parts.at(-1);
    const images = getShownImages(node, resolveImage);
    if (images !== null) {
      if (last?.type === "images") {
        last.images.push(...images);
      } else {
        if (last !== undefined) last.nodes = trimEdge(last.nodes, "end");
        parts.push({ type: "images", images });
      }
    } else if (last?.type === "text") {
      last.nodes.push(node);
    } else if (!isBlank(node)) {
      parts.push({
        type: "text",
        nodes: last === undefined ? [node] : trimEdge([node], "start"),
      });
    }
  }
  return parts;
};
