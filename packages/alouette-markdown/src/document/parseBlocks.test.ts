import { describe, expect, it } from "vitest";
import { parseBlocks } from "./parseBlocks.ts";

const text = (value: string) => ({ type: "text", text: value });
const paragraph = (...children: unknown[]) => ({ type: "paragraph", children });

describe("parseBlocks", () => {
  it("reads the alerts, those with a title and those of another kind", () => {
    expect(
      parseBlocks(
        "> [!NOTE]\n> a\n\n> [!warning] Mind the gap\n> b\n\n> [!question]\n> c",
      ),
    ).toEqual([
      {
        type: "alert",
        kind: "note",
        title: null,
        children: [paragraph(text("a"))],
      },
      {
        type: "alert",
        kind: "warning",
        title: "Mind the gap",
        children: [paragraph(text("b"))],
      },
      {
        type: "alert",
        kind: null,
        title: "Question",
        children: [paragraph(text("c"))],
      },
    ]);
  });

  it("numbers the tasks in the order they are written", () => {
    const [list] = parseBlocks("- [ ] a\n  - [x] b\n- c\n- [ ] d") ?? [];
    expect(list).toMatchObject({
      type: "list",
      start: null,
      items: [
        {
          task: { index: 0, checked: false },
          children: [
            { type: "paragraph" },
            { items: [{ task: { index: 1, checked: true } }] },
          ],
        },
        { task: null },
        { task: { index: 2, checked: false } },
      ],
    });
  });

  it("shows html as text", () => {
    expect(parseBlocks("<b>raw</b>\n\n<img src=x onerror=alert(1)>")).toEqual([
      paragraph(text("<b>raw</b>")),
      paragraph(text("<img src=x onerror=alert(1)>")),
    ]);
  });

  it("drops the address of a script", () => {
    expect(parseBlocks("[press](javascript:alert(1))")).toEqual([
      paragraph(text("press")),
    ]);
  });

  it("finds the definitions given apart, in a code block not closed too", () => {
    const definitions = "[guide]: https://a.test";
    expect(parseBlocks("the [guide]", { definitions })).toEqual([
      paragraph(text("the "), {
        type: "link",
        href: "https://a.test",
        children: [text("guide")],
      }),
    ]);
    expect(parseBlocks("```\na[guide]", { definitions })).toMatchObject([
      { type: "code", text: "a[guide]" },
    ]);
  });

  it("refuses a table too large to be drawn", () => {
    const row = `${"|a".repeat(500)}|\n`;
    const table = `${row}${"|-".repeat(500)}|\n${"|\n".repeat(100)}`;
    expect(parseBlocks(table)).toBeNull();
  });

  it("does not throw on a text of markers", () => {
    for (const marker of ["> ", "- ", "*", "[", "![", "`", "|", "> [!a]\n"]) {
      expect(() => parseBlocks(marker.repeat(3000))).not.toThrow();
    }
  });

  describe("joinLines", () => {
    const join = (source: string) => parseBlocks(source, { joinLines: true });

    it("makes a line break a space, unless it is a hard one", () => {
      expect(parseBlocks("a\nb")).toEqual([paragraph(text("a\nb"))]);
      expect(join("a\nb")).toEqual([paragraph(text("a b"))]);
      expect(join("a  \nb\nc\\\nd")).toEqual([
        paragraph(
          text("a"),
          { type: "lineBreak" },
          text("b c"),
          { type: "lineBreak" },
          text("d"),
        ),
      ]);
    });

    it("leaves no trace of two spaces which break no line", () => {
      const sources = [
        "a  \n\nb",
        "a  \n- b",
        "# a  \nb",
        "`a  \nb`",
        "| a | b |  \n| - | - |  \n| 1 | 2 |  \n",
        "```\na  \nb\n```",
        "- - -  \na",
      ];
      for (const source of sources) {
        const joined = JSON.stringify(join(source));
        expect(joined).not.toContain("\uFDD0");
        expect(joined).not.toContain("lineBreak");
      }
      expect(join("```\na  \nb\n```")).toMatchObject([{ text: "a  \nb" }]);
    });
  });
});
