import { describe, expect, it } from "vitest";
import { highlightCode } from "./highlightCode.web.ts";

const colored = (language: string, code: string): [string, string][] =>
  (highlightCode(language, code) ?? [])
    .filter((token) => token.className !== null)
    .map((token) => [token.text, token.className ?? ""]);

describe("highlightCode", () => {
  it("cuts a fence into tokens that put its text back together", () => {
    const code = 'const answer: number = 42; // the answer\nlog("done");';
    const tokens = highlightCode("ts", code);
    expect(tokens?.map((token) => token.text).join("")).toBe(code);
  });

  it("colors by the editor's roles, through the language's aliases", () => {
    expect(colored("typescript", "const n: number = 42; // why")).toEqual([
      ["const", "text-(color:--editor-token-keyword)"],
      ["number", "text-(color:--editor-token-type)"],
      ["=", "text-(color:--editor-token-keyword)"],
      ["42", "text-(color:--editor-token-constant)"],
      ["// why", "italic text-(color:--editor-token-comment)"],
    ]);
    expect(colored("json", '{ "a": true }')).toEqual([
      ['"a"', "text-(color:--editor-token-property)"],
      ["true", "text-(color:--editor-token-constant)"],
    ]);
  });

  it("leaves plain a fence with no language or one the editor cannot parse", () => {
    expect(highlightCode(undefined, "ls -la")).toBeNull();
    expect(highlightCode("", "ls -la")).toBeNull();
    expect(highlightCode("bash", "ls -la")).toBeNull();
  });
});
