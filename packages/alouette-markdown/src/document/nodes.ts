/*
 * What the components render: a tree of our own, so that the parser stays an
 * implementation detail of `parseBlocks`.
 */

export type MarkdownInline =
  | { type: "code"; text: string }
  | { type: "emphasis"; children: MarkdownInline[] }
  | { type: "footnoteReference"; number: number }
  | { type: "image"; src: string; alt: string }
  | { type: "lineBreak" }
  | { type: "link"; href: string; children: MarkdownInline[] }
  | { type: "strikethrough"; children: MarkdownInline[] }
  | { type: "strong"; children: MarkdownInline[] }
  | { type: "text"; text: string };

export const alertKinds = [
  "note",
  "tip",
  "important",
  "warning",
  "caution",
] as const;

/** The five kinds of GitHub. */
export type MarkdownAlertKind = (typeof alertKinds)[number];

export type MarkdownAlertNode = {
  type: "alert";
  children: MarkdownBlock[];
} & (
  | {
      kind: MarkdownAlertKind;
      /** `null` for the name of its kind. */
      title: string | null;
    }
  | { kind: null; title: string }
);

export interface MarkdownCodeNode {
  type: "code";
  text: string;
  language: string | undefined;
  title: string | undefined;
}

export interface MarkdownTaskNode {
  /** Its rank among all those of the source. */
  index: number;
  checked: boolean;
}

export interface MarkdownListItemNode {
  /** `null` for an item which is not a task. */
  task: MarkdownTaskNode | null;
  children: MarkdownBlock[];
}

export interface MarkdownListNode {
  type: "list";
  /** The number of the first item, `null` for a bullet list. */
  start: number | null;
  /** Written with blank lines between its items. */
  loose: boolean;
  items: MarkdownListItemNode[];
}

export type MarkdownAlign = "center" | "left" | "right";

export interface MarkdownTableNode {
  type: "table";
  align: readonly (MarkdownAlign | undefined)[];
  header: MarkdownInline[][];
  rows: MarkdownInline[][][];
}

export interface MarkdownFootnotesNode {
  type: "footnotes";
  items: { number: number; children: MarkdownBlock[] }[];
}

export type MarkdownBlock =
  | MarkdownAlertNode
  | MarkdownCodeNode
  | MarkdownFootnotesNode
  | MarkdownListNode
  | MarkdownTableNode
  | {
      type: "heading";
      depth: 1 | 2 | 3 | 4 | 5 | 6;
      children: MarkdownInline[];
    }
  | { type: "paragraph"; children: MarkdownInline[] }
  | { type: "quote"; children: MarkdownBlock[] }
  | { type: "separator" };
