import { describe, expect, it } from "vitest";
import { getBlocksText } from "./getMarkdownText.ts";
import { parseBlocks } from "./parseBlocks.ts";
import { settleMarkdown } from "./settleMarkdown.ts";

describe("settleMarkdown", () => {
  it.each([
    ["some **bold te", "some **bold te**"],
    ["some **", "some"],
    ["some **bold*", "some **bold**"],
    ["some **bold**", "some **bold**"],
    ["run `pnpm te", "run `pnpm te`"],
    ["run `", "run"],
    ["see [the doc](https://exa", "see the doc"],
    ["see [the do", "see the do"],
    ["see [the doc]", "see the doc"],
    ["see [the doc](https://a.b) now", "see [the doc](https://a.b) now"],
    ["an image ![alt](https://a", "an image alt"],
    ["2 * 3 and a*b", "2 * 3 and a*b"],
    ["**a *b", "__a *b*__"],
    ["a\\*b", "a\\*b"],
    ["- **one**\n- **tw", "- **one**\n- **tw**"],
  ])("closes the sentence of %j", (text, settled) => {
    expect(settleMarkdown(text)).toBe(settled);
  });

  it.each([
    ["text\n-", "text"],
    ["text\n\n##", "text\n"],
    ["text\n``", "text"],
    ["- one\n- ", "- one"],
    ["- one\n- [", "- one"],
    ["1. one\n2", "1. one"],
    ["text\n\n> [", "text\n"],
    ["text\n\n> [!NOT", "text\n"],
    ["text\n\n> [!NOTE]", "text\n"],
  ])("holds the marker of %j", (text, settled) => {
    expect(settleMarkdown(text)).toBe(settled);
  });

  it("leaves what is in a fence, but its closing", () => {
    const code = "```ts\nconst a = **b;\n- ";
    expect(settleMarkdown(code)).toBe(code);
    expect(settleMarkdown("```ts\na\n``")).toBe("```ts\na");
  });

  it("holds every marker that ends the text", () => {
    expect(settleMarkdown("some ~~***~~*")).toBe("some");
    expect(settleMarkdown("**some *~~")).toBe("**some**");
  });

  it("does not choke on a text of markers", () => {
    const markers = "~~*".repeat(5000);
    const startedAt = performance.now();
    expect(settleMarkdown(`a ${markers}`)).toBe("a");
    expect(settleMarkdown(`a ${markers}b`)).toBe(`a ${markers}b`);
    expect(performance.now() - startedAt).toBeLessThan(500);
  });

  it.each(["\nHello", "\n\nHello **you"])(
    "comes to an end on %j, which starts with a line break",
    (text) => {
      expect(settleMarkdown(text)).toMatch(/^\n+Hello/);
    },
  );

  it("shows a table as soon as its header is complete", () => {
    const table = "| Name | Use |\n| --- | --- |\n| a | b |";
    const types = new Set<string>();
    for (let end = 1; end <= table.length; end += 1) {
      const settled = settleMarkdown(table.slice(0, end));
      for (const { type } of parseBlocks(settled) ?? []) types.add(type);
    }
    expect([...types]).toEqual(["table"]);
  });

  it.each([
    'see [a](https://x.test "title") now and [b](https://x.test/c_(d)) then',
    "**Note: *this* is** and *a **b** c* and ***all*** of it",
    "an _it_ and __bold__ and snake_case_name and __a _b_ c__ end",
    "![alt](i.png) and [![alt](i.png)](https://x.test) and [a][a]\n\nend",
    "> | a | b |\n> | - | - |\n> | 1 | 2 |\n\nend",
    "| Name | What it does |\n|---|---|\n| a | b |\n\n|a|b|\n|-|-|\n|1|2|",
    "1. one\n\n2. **two**\n\n3. three",
    "> ```\n> a\n\nb\n\nThe **answer** is",
    "> [!NOTE]\n> text **bold**\n\n- [ ] a\n- [x] b\n\n~~gone~~ for good",
  ])("shows no marker at any length of %j", (text) => {
    for (let end = 1; end <= text.length; end += 1) {
      const blocks = parseBlocks(settleMarkdown(text.slice(0, end)), {
        definitions: "[a]: https://x.test",
        streaming: true,
      });
      const shown = getBlocksText(blocks ?? []);
      expect(shown, text.slice(0, end)).not.toMatch(/[*`|~[\]]|\b_|_\b|\(http/);
    }
  });

  it("shows a text which only looks like markup", () => {
    expect(settleMarkdown("The answer:\n42")).toBe("The answer:\n42");
    expect(settleMarkdown("|x| is the absolute value")).toBe(
      "|x| is the absolute value",
    );
    expect(settleMarkdown("[a](not a link")).toBe("[a](not a link");
  });
});
