import type { ReactNode } from "react";
import { createContext } from "react";
import type { MarkdownLabels } from "./defaultMarkdownLabels";
import { defaultMarkdownLabels } from "./defaultMarkdownLabels";
import type { FindMarkdownLinks, ResolveMarkdownLink } from "./links";
import { resolveWebLink } from "./links";

export type MarkdownSize = "md" | "sm";

export interface MarkdownCode {
  text: string;
  /** What is written after the opening of the block: `ts`, `json`. */
  language: string | undefined;
  title: string | undefined;
}

export interface MarkdownCodeToken {
  text: string;
  /** For a `Text`, `null` for plain text. */
  className: string | null;
}

/** `null` for a language it does not know: the code stays plain. */
export type HighlightMarkdownCode = (
  language: string | undefined,
  code: string,
) => readonly MarkdownCodeToken[] | null;

export interface MarkdownRendering {
  size: MarkdownSize;
  fitWidth: boolean;
  headingLevel: number;
  labels: MarkdownLabels;
  resolveLink: ResolveMarkdownLink;
  findLinks: FindMarkdownLinks | undefined;
  resolveImage: ((src: string) => string | null) | undefined;
  highlightCode: HighlightMarkdownCode | undefined;
  renderCodeBlock: ((code: MarkdownCode) => ReactNode) | undefined;
}

export const MarkdownContext = createContext<MarkdownRendering>({
  size: "md",
  fitWidth: false,
  headingLevel: 2,
  labels: defaultMarkdownLabels,
  resolveLink: resolveWebLink,
  findLinks: undefined,
  resolveImage: undefined,
  highlightCode: undefined,
  renderCodeBlock: undefined,
});
