import { describe, expect, it } from "vitest";
import { createMarkdownSplitter } from "./createMarkdownSplitter.ts";
import {
  collectLinkDefinitions,
  definitionsUsedIn,
} from "./linkDefinitions.ts";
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

3. third

- a list
\`\`\`\`\`\`

a fence which is not in it
\`\`\` >
  \`\`\`
> a fence which ends with its quote

[x]: https://a.test
[WARN]: no definition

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

/** Without the blank lines at the end of a code, which no one sees. */
const readBlocks = (text: string, definitions?: string): unknown[] =>
  JSON.parse(
    JSON.stringify(parseBlocks(text, { definitions })),
    (key, value: unknown) =>
      key === "text" && typeof value === "string"
        ? value.replace(/\n+$/, "")
        : value,
  ) as unknown[];

describe("createMarkdownSplitter", () => {
  it("gives the blocks of the text parsed whole, at every length", () => {
    const split = createMarkdownSplitter();
    for (let end = 0; end <= sample.length; end += 1) {
      const text = sample.slice(0, end);
      const { closed, tail } = split(text);
      expect(closed.join("") + tail).toBe(text);
      expect([...closed, tail].flatMap((part) => readBlocks(part))).toEqual(
        readBlocks(text),
      );
    }
  });

  it("gives them for any mix of lines, however it is received", () => {
    const lines =
      "|- a|* b|  c|    d|1. e|2. f|  - g|```|  ```|    ```|> h|> ```|text|# i|---|[x]: https://a.test|[x]: not one|- ```|> [!NOTE]".split(
        "|",
      );
    let seed = 1;
    const pick = (count: number): number => {
      seed = (seed * 48_271) % 2_147_483_647;
      return seed % count;
    };
    for (let round = 0; round < 1500; round += 1) {
      const text = Array.from({ length: 8 }, () =>
        pick(3) === 0 ? "" : lines[pick(lines.length)],
      ).join("\n");
      const split = createMarkdownSplitter();
      for (let end = 1; end < text.length; end += 1) split(text.slice(0, end));
      const { closed, tail } = split(text);
      const definitions = collectLinkDefinitions(text);
      expect(
        [...closed, tail].flatMap((part) =>
          readBlocks(part, definitionsUsedIn(part, definitions)),
        ),
        text,
      ).toEqual(readBlocks(text));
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
