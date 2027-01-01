import { describe, expect, it } from "vitest";
import { createMarkdownSplitter } from "./createMarkdownSplitter.ts";
import { parseBlocks } from "./parseBlocks.ts";

const sample = `# Title

A paragraph
on two lines.

- one

- two
  more

  \`\`\`ts
  const a = 1;

  const b = 2;
  \`\`\`

- three

After the list.

\`\`\`md
- not a list

\`\` not the end

    \`\`\`
still code
\`\`\`

> quote

> same quote

> [!NOTE]
> an alert

1. first
2. second

- - \`\`\`
    in two lists

    still in them
    \`\`\`

| a | b |
| - | - |
| 1 | 2 |

Text directly:
- a

- b

end`;

describe("createMarkdownSplitter", () => {
  it("gives the blocks of the text parsed whole, at every length", () => {
    const split = createMarkdownSplitter();
    for (let end = 0; end <= sample.length; end += 1) {
      const text = sample.slice(0, end);
      const { closed, tail } = split(text);
      expect(closed.join("") + tail).toBe(text);
      expect([...closed, tail].flatMap((part) => parseBlocks(part))).toEqual(
        parseBlocks(text),
      );
    }
  });

  it("cuts after each block", () => {
    const { closed, tail } = createMarkdownSplitter()(
      "# Title\n\ntext\n\n- a\n\n- b\n\n```\na\n\nb\n```\n\nend",
    );
    expect(closed).toEqual([
      "# Title\n\n",
      "text\n\n",
      "- a\n\n- b\n\n",
      "```\na\n\nb\n```\n\n",
    ]);
    expect(tail).toBe("end");
  });

  it("keeps the blocks already closed when text is added", () => {
    const split = createMarkdownSplitter();
    const before = split("one\n\ntwo\n\nthr").closed;
    expect(split("one\n\ntwo\n\nthree").closed).toBe(before);
    expect(split("one\n\ntwo\n\nthree\n\nfour").closed).toEqual([
      "one\n\n",
      "two\n\n",
      "three\n\n",
    ]);
  });

  it("starts again when the text is another one", () => {
    const split = createMarkdownSplitter();
    split("one\n\ntwo");
    expect(split("other")).toEqual({ closed: [], tail: "other" });
  });
});
