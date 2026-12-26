import type { CodeToken } from "./highlightCode.shared";

/**
 * Always `null` on native: the token colors are variables of `editor.css`, web
 * only, so the parsers would be bundled for nothing.
 */
export const highlightCode = (
  _language: string | undefined,
  _code: string,
): CodeToken[] | null => null;
