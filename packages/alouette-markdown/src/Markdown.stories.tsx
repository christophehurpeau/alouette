import {
  type Mock,
  expect,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { StoryGridColProps } from "alouette";
import { Box, Button, Story, StoryGrid, Text, View } from "alouette";
import { type ReactNode, useState } from "react";
import { Markdown, type MarkdownProps } from "./Markdown";
import type { MarkdownCode, MarkdownCodeToken } from "./MarkdownContext";
import {
  type FoundMarkdownLink,
  type MarkdownLink,
  resolveWebLink,
} from "./links";

type ThisStory = StoryObj<typeof Markdown>;

const releaseNotes = `# Release notes

The queue is now **flushed in order**, _once_, and ~~twice~~ never again. See
[the guide](https://example.com/guide) or https://example.com/changes.

## What changes

- A message is sent \`3\` times at most
- The delay is an option:

  \`\`\`json
  { "retries": 3, "delay": null }
  \`\`\`

- [x] Write the migration
- [ ] Publish it

| Option | Default | What it does |
| :--- | :---: | :--- |
| \`retries\` | 3 | How many times a message is sent again |
| \`delay\` | 200 ms | How long it waits before |

> [!WARNING]
> The old queue is not read anymore.

> Simple is better than easy.

---

The end.`;

const openInApp = fn();

/** A path of the app, and a reference found in the text. */
const resolveAppLink = (href: string): MarkdownLink | null =>
  href.startsWith("/") || href.startsWith("issue:")
    ? {
        href: href.startsWith("/") ? href : undefined,
        onPress: () => {
          openInApp(href);
        },
      }
    : resolveWebLink(href);

const findIssues = (text: string): FoundMarkdownLink[] =>
  [...text.matchAll(/#(\d+)/g)].map(({ index, 0: found, 1: number = "" }) => ({
    start: index,
    end: index + found.length,
    href: `issue:${number}`,
  }));

const drawImage = (width: number, height: number, color: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}"><rect width="100%" height="100%" fill="${color}"/></svg>`,
  )}`;

const resolveDemoImage = (src: string): string | null => {
  switch (src) {
    case "chart.png":
      return drawImage(360, 160, "#4f7cac");
    case "wide.png":
      return drawImage(2400, 400, "#7a9e7e");
    case "build.svg":
      return drawImage(90, 20, "#3a7d44");
    case "version.svg":
      return drawImage(70, 20, "#4f7cac");
    case "broken.png":
      return "data:image/png;base64,broken";
    default:
      return null;
  }
};

const highlightKeywords = (
  language: string | undefined,
  code: string,
): MarkdownCodeToken[] | null =>
  language === "ts"
    ? code.split(/\b(const|return|function)\b/).map((text, index) => ({
        text,
        className: index % 2 === 1 ? "font-mono-bold" : null,
      }))
    : null;

const renderDiagram = ({ language, text }: MarkdownCode): ReactNode =>
  language === "diagram" ? (
    <Box className="surface-flat surface-sm items-center">
      <Text className="text-muted text-sm">{`A diagram of ${text}`}</Text>
    </Box>
  ) : undefined;

function DemoCol({ title, children }: StoryGridColProps): ReactNode {
  return (
    <StoryGrid.Col title={title}>
      <View className="pr-m">{children}</View>
    </StoryGrid.Col>
  );
}

function TaskDemo({
  text: initialText,
  onTaskToggle,
  ...props
}: MarkdownProps): ReactNode {
  const [text, setText] = useState(initialText);
  return (
    <Markdown
      {...props}
      text={text}
      onTaskToggle={(nextText) => {
        setText(nextText);
        onTaskToggle?.(nextText);
      }}
    />
  );
}

export default {
  title: "alouette-markdown/Markdown",
  component: Markdown,
  parameters: {
    componentSubtitle:
      "A markdown text drawn with alouette's components, also while it is being written.",
  },
  argTypes: {
    text: { control: "text" },
    size: { control: "inline-radio", options: ["sm", "md"] },
    streaming: { control: "boolean" },
    fitWidth: { control: "boolean" },
    joinLines: { control: "boolean" },
    headingLevel: { control: "inline-radio", options: [1, 2, 3, 4, 5, 6] },
  },
} satisfies Meta<typeof Markdown>;

export const MarkdownPreviewStory: ThisStory = {
  name: "Markdown Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { text: releaseNotes },
};

export const MarkdownVariantsStory: ThisStory = {
  name: "Markdown Variants",
  render: () => (
    <Story>
      <Story.Section title="Sizes">
        <StoryGrid.Row>
          <DemoCol title="md">
            <Markdown text={releaseNotes} />
          </DemoCol>
          <DemoCol title="sm">
            <Markdown size="sm" text={releaseNotes} />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Headings">
        <StoryGrid.Row>
          <DemoCol title="md">
            <Markdown
              text={
                "# One, with `code`\n\ntext\n\n## Two, with [a link](https://example.com)\n\ntext\n\n### Three\n\ntext\n\n#### Four\n\ntext\n\n##### Five\n\ntext"
              }
            />
          </DemoCol>
          <DemoCol title="sm">
            <Markdown
              size="sm"
              text={
                "# One, with `code`\n\ntext\n\n## Two, with [a link](https://example.com)\n\ntext\n\n### Three\n\ntext\n\n#### Four\n\ntext\n\n##### Five\n\ntext"
              }
            />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Lists">
        <StoryGrid.Row>
          <DemoCol title="Nested">
            <Markdown
              text={"- one\n  - two\n    1. three\n    2. four\n- five"}
            />
          </DemoCol>
          <DemoCol title="Numbers of two digits">
            <Markdown text={"8. eight\n9. nine\n10. ten\n11. eleven"} />
          </DemoCol>
          <DemoCol title="Loose">
            <Markdown
              text={"- one\n\n  another paragraph of it\n\n- two\n\n- three"}
            />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Tasks">
        <StoryGrid.Row>
          <DemoCol title="Read only">
            <Markdown
              text={
                "- [x] done\n- [ ] to do, with [a link](https://example.com)\n  - [ ] under it"
              }
            />
          </DemoCol>
          <DemoCol title="onTaskToggle">
            <TaskDemo
              text={
                "- [x] done\n- [ ] to do, with [a link](https://example.com)\n  - [ ] under it"
              }
            />
          </DemoCol>
          <DemoCol title="sm">
            <TaskDemo size="sm" text={"- [x] done\n- [ ] to do"} />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Alerts">
        <StoryGrid.Row>
          <DemoCol title="Kinds">
            <Markdown
              text={
                "> [!NOTE]\n> Good to know, with `code`.\n\n> [!TIP]\n> A better way.\n\n> [!IMPORTANT]\n> Not to miss.\n\n> [!WARNING]\n> Needs attention.\n\n> [!CAUTION]\n> May break."
              }
            />
          </DemoCol>
          <DemoCol title="Titles, labels">
            <Markdown
              labels={{ note: "Remarque" }}
              text={
                "> [!NOTE]\n> A translated title.\n\n> [!TIP] Its own title, longer than the line it is written on\n> - a list\n> - in it\n\n> [!QUESTION]\n> Another kind.\n\n> [!WARNING] Only a title"
              }
            />
          </DemoCol>
          <DemoCol title="sm">
            <Markdown
              size="sm"
              text={"> [!NOTE]\n> Good to know.\n\n> A quote."}
            />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Code">
        <StoryGrid.Row>
          <DemoCol title="Title, highlightCode">
            <Markdown
              highlightCode={highlightKeywords}
              text={
                '```ts title="src/queue.ts"\nconst retries = 3;\n\nfunction flush() {\n  return send(messages, { retries, delay: 200, keepOrder: true });\n}\n```'
              }
            />
          </DemoCol>
          <DemoCol title="fitWidth">
            <Markdown
              fitWidth
              text={
                "```\ncurl -fsSL https://example.com/a/very/long/path/to/install.sh | bash -s -- --prefix=/usr/local\n```"
              }
            />
          </DemoCol>
          <DemoCol title="renderCodeBlock">
            <Markdown
              renderCodeBlock={renderDiagram}
              text={"```diagram\nthe queue\n```\n\n```\na plain code\n```"}
            />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Tables">
        <StoryGrid.Row>
          <DemoCol title="Alignments">
            <Markdown
              text={
                "| Left | Center | Right |\n| :-- | :-: | --: |\n| a | b | 1 |\n| a longer text | `code` | 1200 |\n| | | |"
              }
            />
          </DemoCol>
          <DemoCol title="Wider than its frame">
            <View className="w-[320px]">
              <Markdown
                text={
                  "| Option | Default | What it does | Since |\n| - | - | - | - |\n| `retries` | 3 | How many times a message is sent again | 2.1 |"
                }
              />
            </View>
          </DemoCol>
          <DemoCol title="fitWidth">
            <View className="w-[320px]">
              <Markdown
                fitWidth
                text={
                  "| Option | Default | What it does | Since |\n| - | - | - | - |\n| `retries` | 3 | How many times a message is sent again | 2.1 |"
                }
              />
            </View>
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Images">
        <StoryGrid.Row>
          <DemoCol title="Not loaded">
            <Markdown text="A ![chart of the week](https://example.com/chart.png) in a text." />
          </DemoCol>
          <DemoCol title="resolveImage">
            <Markdown
              resolveImage={resolveDemoImage}
              text={
                "[![build](build.svg)](https://example.com/build) ![version](version.svg)\n\nBefore it ![a chart](chart.png) and after."
              }
            />
          </DemoCol>
          <DemoCol title="Wide, broken, refused">
            <Markdown
              resolveImage={resolveDemoImage}
              text={
                "![a wide one](wide.png)\n\n![a broken one](broken.png)\n\n[![a broken one in a link](broken.png)](https://example.com)\n\n![a refused one](other.png)"
              }
            />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Links">
        <StoryGrid.Row>
          <DemoCol title="Default">
            <Markdown text="[a page](https://example.com), **[bold with `code`](https://example.com)**, `https://example.com`, https://example.com, [a path](/settings) which leads nowhere" />
          </DemoCol>
          <DemoCol title="resolveLink, findLinks">
            <Markdown
              resolveLink={resolveAppLink}
              findLinks={findIssues}
              text="[Settings](/settings), fixed by #12 and `#13`, not `a #14`"
            />
          </DemoCol>
          <DemoCol title="Longer than the line">
            <View className="w-[320px]">
              <Markdown
                text={`See [a link whose text goes on over more than one line of its frame](https://example.com) and https://example.com/${"a-long-path/".repeat(6)}end`}
              />
            </View>
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Line breaks">
        <StoryGrid.Row>
          <DemoCol title="Kept">
            <Markdown text={"one line\nand another,  \nand a third"} />
          </DemoCol>
          <DemoCol title="joinLines">
            <Markdown
              joinLines
              text={"one line\nand another,  \nand a hard break before"}
            />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Footnotes, html, no text">
        <StoryGrid.Row>
          <DemoCol title="Footnotes">
            <Markdown
              text={
                "A claim[^a], and another[^b].\n\n[^a]: Where it comes from.\n[^b]: [A page](https://example.com)."
              }
            />
          </DemoCol>
          <DemoCol title="Html is text">
            <Markdown text="<b>raw</b> <img src=x onerror=alert(1)>" />
          </DemoCol>
          <DemoCol title="Empty">
            <Markdown text="" />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Streaming, cut in the middle">
        <StoryGrid.Row>
          <DemoCol title="In a bold text and a link">
            <Markdown
              streaming
              text="Some **bold and [the guide](https://exam"
            />
          </DemoCol>
          <DemoCol title="In a code">
            <Markdown streaming text={"```ts\nconst a = 1;\n``"} />
          </DemoCol>
          <DemoCol title="In a table">
            <Markdown streaming text={"| Name | Use |\n| -"} />
          </DemoCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="On a surface, in a narrow frame">
        <Box className="surface w-[320px]">
          <Markdown
            text={
              "## A heading which takes more than one line\n\n1. An item with a_very_long_identifier_which_has_no_space_to_wrap_at\n\n> A quote longer than the line it is written on"
            }
          />
        </Box>
      </Story.Section>
    </Story>
  ),
};

export const MarkdownTestsStory: ThisStory = {
  name: "Markdown Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Structure">
        <Markdown text={releaseNotes} />
      </Story.Section>
      <Story.Section title="Heading level">
        <Markdown headingLevel={1} text="# The title" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Release notes", level: 2 }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", { name: "What changes", level: 3 }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", { name: "The title", level: 1 }),
    ).toBeVisible();

    const table = within(canvas.getByRole("table"));
    await expect(table.getAllByRole("columnheader")).toHaveLength(3);
    await expect(table.getAllByRole("row")).toHaveLength(3);

    await expect(canvas.getByRole("note", { name: "Warning" })).toBeVisible();

    const done = canvas.getByRole("checkbox", { name: "Write the migration" });
    await expect(done).toBeChecked();
    await expect(done).toHaveAttribute("aria-readonly", "true");

    const paragraph = canvas.getByText("The end.").closest("p");
    await expect(paragraph).toHaveStyle({ fontSize: "16px" });
    // a <p> holds no block: the browser would close it there
    for (const element of canvasElement.querySelectorAll("p")) {
      await expect(element.querySelector("div, p")).toBeNull();
    }
  },
};

export const MarkdownLinkTestsStory: ThisStory = {
  name: "Markdown Link Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => {
    openInApp.mockClear();
  },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Links">
        <Markdown
          resolveLink={resolveAppLink}
          findLinks={findIssues}
          text={
            "# About [a page](https://example.com/page)\n\n[Settings](/settings), #12, [mail](mailto:a@example.com), [nowhere](other.md) and [a script](javascript:alert(1))"
          }
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("link")).toHaveLength(4);

    const page = canvas.getByRole("link", { name: "a page" });
    await expect(page.tagName).toBe("A");
    await expect(page).toHaveAttribute("href", "https://example.com/page");
    await expect(page).toHaveAttribute("target", "_blank");
    await expect(page).toHaveAttribute("rel", "noopener noreferrer");
    // in the font of the heading it is in
    const heading = canvas.getByRole("heading");
    await expect(getComputedStyle(page).fontSize).toBe(
      getComputedStyle(heading).fontSize,
    );

    await expect(
      canvas.getByRole("link", { name: "mail" }),
    ).not.toHaveAttribute("target");

    const settings = canvas.getByRole("link", { name: "Settings" });
    await expect(settings).toHaveAttribute("href", "/settings");
    await userEvent.click(settings);
    await expect(openInApp).toHaveBeenLastCalledWith("/settings");

    // without an address, the keyboard reaches it all the same
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "#12" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(openInApp).toHaveBeenLastCalledWith("issue:12");
    await expect(openInApp).toHaveBeenCalledTimes(2);
  },
};

export const MarkdownTaskTestsStory: ThisStory = {
  name: "Markdown Task Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    text: "# Tasks\n\n- [ ] first\n- [x] second\n\n```\ncode\n```\n\n1. [ ] third\n",
    onTaskToggle: fn(),
    renderCodeBlock: fn((): ReactNode => undefined),
  },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section title="Tasks">
        <TaskDemo {...args} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole("checkbox", { name: "first" });
    await expect(first).not.toBeChecked();
    await expect(args.renderCodeBlock).toHaveBeenCalled();
    const { renderCodeBlock } = args;
    const callsBefore = (renderCodeBlock as Mock).mock.calls.length;
    await userEvent.click(first);
    await expect(args.onTaskToggle).toHaveBeenLastCalledWith(
      "# Tasks\n\n- [x] first\n- [x] second\n\n```\ncode\n```\n\n1. [ ] third\n",
    );
    await waitFor(() => expect(first).toBeChecked());

    // in another block of the text, with the change before it
    const third = canvas.getByRole("checkbox", { name: "third" });
    third.focus();
    await userEvent.keyboard(" ");
    await expect(args.onTaskToggle).toHaveBeenLastCalledWith(
      "# Tasks\n\n- [x] first\n- [x] second\n\n```\ncode\n```\n\n1. [x] third\n",
    );
    await waitFor(() => expect(third).toBeChecked());
    await expect(third).toHaveFocus();

    // the blocks without a change are not drawn again
    await expect(renderCodeBlock).toHaveBeenCalledTimes(callsBefore);
  },
};

export const MarkdownImageTestsStory: ThisStory = {
  name: "Markdown Image Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Not loaded">
        <Markdown text="![tracker](https://example.com/pixel.png?reader=1)" />
      </Story.Section>
      <Story.Section title="Loaded">
        <Markdown
          resolveImage={resolveDemoImage}
          text={
            "Before ![a chart](chart.png) after\n\n[![build](build.svg)](https://example.com/build)\n\n![broken](broken.png)"
          }
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "tracker" })).toBeVisible();

    const chart = await canvas.findByRole("img", { name: "a chart" });
    await waitFor(() => expect(chart.offsetWidth).toBe(360));
    await expect(chart.offsetHeight).toBe(160);
    await expect(canvas.getByText("Before")).toBeVisible();

    const build = await canvas.findByRole("link", { name: "build" });
    await expect(build).toHaveAttribute("href", "https://example.com/build");
    // nothing to open: its source is not an address
    await expect(await canvas.findByText("broken")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "broken" })).toBeNull();
  },
};

function TypedMarkdown({ text, ...props }: MarkdownProps): ReactNode {
  const [end, setEnd] = useState(0);
  return (
    <>
      <Button
        size="sm"
        text="Write"
        onPress={() => {
          const write = (nextEnd: number): void => {
            setEnd(nextEnd);
            if (nextEnd < text.length) {
              requestAnimationFrame(() => {
                write(nextEnd + 7);
              });
            }
          };
          write(1);
        }}
      />
      <Markdown
        {...props}
        text={text.slice(0, end)}
        streaming={end < text.length}
      />
    </>
  );
}

export const MarkdownStreamingTestsStory: ThisStory = {
  name: "Markdown Streaming Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { text: releaseNotes },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section title="Streaming">
        <TypedMarkdown {...args} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const shown: string[] = [];
    const observer = new MutationObserver(() => {
      shown.push(canvasElement.textContent);
    });
    observer.observe(canvasElement, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    await userEvent.click(canvas.getByRole("button", { name: "Write" }));
    const title = await canvas.findByRole("heading", { name: /^Release/ });
    await waitFor(() => expect(canvas.getByText("The end.")).toBeVisible(), {
      timeout: 10_000,
    });
    observer.disconnect();

    await expect(shown.length).toBeGreaterThan(20);
    await expect(
      shown.filter((text) => /\*\*|```|\| ?[-:]|~~|\[!|\]\(/.test(text)),
    ).toEqual([]);
    // what is written is not drawn again
    await expect(title).toBeInTheDocument();
  },
};
