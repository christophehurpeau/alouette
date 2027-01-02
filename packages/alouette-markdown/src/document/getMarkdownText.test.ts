import { describe, expect, it } from "vitest";
import { getMarkdownAddresses } from "./getMarkdownAddresses.ts";
import { getMarkdownText } from "./getMarkdownText.ts";

describe("getMarkdownText", () => {
  it("leaves the markup out", () => {
    expect(
      getMarkdownText(
        "## The **queue**\n\nIt kept a `message` for [later](https://a.test).\n\n- one\n- [x] two\n\n> [!TIP]\n> three",
      ),
    ).toBe("The queue\nIt kept a message for later.\none\ntwo\nTip\nthree");
  });

  it("keeps code and tables", () => {
    expect(
      getMarkdownText(
        "```ts\nconst a = 1;\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |",
      ),
    ).toBe("ts\nconst a = 1;\na\tb\n1\t2");
  });

  it("keeps the title of a code rather than its language", () => {
    expect(getMarkdownText('```ts title="src/a.ts"\nconst a = 1;\n```')).toBe(
      "src/a.ts\nconst a = 1;",
    );
    expect(getMarkdownText("```\nconst a = 1;\n```")).toBe("const a = 1;");
  });

  it("names an image by its text, or else by its address", () => {
    expect(getMarkdownText("![a queue](a.png) ![](b.png)")).toBe(
      "a queue b.png",
    );
  });
});

describe("getMarkdownAddresses", () => {
  it("finds the links, the images and the codes, wherever they are", () => {
    expect(
      getMarkdownAddresses(
        "# [a](b.md)\n\n- ![c](d.png) and **`e.ts`**\n\n> https://f.test\n\n| `g` |\n| - |\n| [![h](i.png)](j) |",
      ),
    ).toEqual({
      links: ["b.md", "https://f.test", "j"],
      images: ["d.png", "i.png"],
      codes: ["e.ts", "g"],
    });
  });
});
