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
    ).toBe("const a = 1;\na\tb\n1\t2");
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
