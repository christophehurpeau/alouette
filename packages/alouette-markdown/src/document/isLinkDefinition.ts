import { parseMarkdown } from "@tanstack/markdown/parser";

const definitionLike = /^ {0,3}\[[^\n\]]+\]:[\t ]*\S/;

/**
 * Whether a line gives the address of a label (`[guide]: https://…`) or a
 * footnote. The parser takes those out of the text, and only it can tell them
 * from a text which looks like one (`[WARN]: disk is full`).
 */
export const isLinkDefinition = (line: string): boolean =>
  definitionLike.test(line) && parseMarkdown(line).children.length === 0;
