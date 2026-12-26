import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Story, Text, View } from "alouette";
import type { ReactNode } from "react";
import { useState } from "react";
import { MarkdownEditor } from "./MarkdownEditor";
import type { MarkdownEditorProps } from "./MarkdownEditor.shared";
import type { EditorHighlight } from "./codemirror/highlights";

type ThisStory = StoryObj<typeof MarkdownEditor>;

const sample = [
  "---",
  "name: Release notes",
  "draft: true",
  "---",
  "# Heading 1",
  "",
  "Some **bold**, _italic_, ~~struck~~ and `inline code`, a [link](https://example.com) and :rocket:.",
  "",
  "## Heading 2",
  "",
  "- a bullet",
  "- [x] done",
  "- [ ] to do",
  "",
  "1. first",
  "2. second",
  "",
  "> a quote",
  "",
  "### Heading 3",
  "",
  "| Name | Count |",
  "| :--- | ----: |",
  "| Ada  |    42 |",
  "",
  "```ts",
  "// the answer",
  "const answer: number = compute(42);",
  "```",
  "",
  "---",
  "",
  "The end.",
].join("\n");

const alerts = ["note", "tip", "important", "warning", "caution"]
  .map((type) => `> [!${type.toUpperCase()}]\n> The ${type} alert.`)
  .join("\n\n");

const steps = [
  "# Plan",
  "",
  "1. Add a `hello.txt` file at the root.",
  "2. Check its content with `cat hello.txt`.",
].join("\n");

const longContent = [
  "## A heading long enough to wrap in a narrow frame",
  "",
  "A paragraph that wraps, then https://example.com/a/path/without/any/space/to/break/on/anywhere.",
  "",
  "```ts",
  'const message = "a line of code longer than the frame it is shown in";',
  "```",
].join("\n");

function Controlled({
  value: initialValue,
  ...props
}: Omit<MarkdownEditorProps, "onChange">): ReactNode {
  const [value, setValue] = useState(initialValue);
  return <MarkdownEditor {...props} value={value} onChange={setValue} />;
}

const passage = (id: string, text: string): EditorHighlight => {
  const from = steps.indexOf(text);
  return { id, from, to: from + text.length };
};

/** Select a passage, press Comment: it is marked, and pressing it activates it. */
function Annotated(): ReactNode {
  const [highlights, setHighlights] = useState<EditorHighlight[]>([
    passage("1", "`hello.txt` file"),
    passage("2", "Check its content"),
  ]);
  const [active, setActive] = useState<string | null>("2");
  return (
    <View className="gap-xs">
      <MarkdownEditor
        readOnly
        aria-label="Plan"
        value={steps}
        highlights={highlights}
        activeHighlightId={active}
        renderSelectionAction={(selection) => (
          <Button
            size="sm"
            text="Comment"
            onPress={() => {
              const id = String(highlights.length + 1);
              setHighlights([...highlights, { id, ...selection }]);
              setActive(id);
            }}
          />
        )}
        onHighlightPress={setActive}
      />
      <Text className="text-sm text-muted">{`active: ${active ?? "none"}`}</Text>
    </View>
  );
}

export default {
  title: "alouette-editor/MarkdownEditor",
  component: MarkdownEditor,
  parameters: {
    componentSubtitle:
      "Markdown edited as the text it is, styled in place with every marker left visible. A plain TextArea on native.",
  },
  argTypes: {
    value: { control: "text" },
    compact: { control: "boolean" },
    emoji: { control: "boolean" },
    lineNumbers: { control: "boolean" },
    readOnly: { control: "boolean" },
  },
} satisfies Meta<typeof MarkdownEditor>;

export const MarkdownEditorPreviewStory: ThisStory = {
  name: "MarkdownEditor Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Markdown", value: sample },
  render: (args) => <Controlled {...args} />,
};

export const MarkdownEditorVariantsStory: ThisStory = {
  name: "MarkdownEditor Variants",
  render: () => (
    <Story>
      <Story.Section title="Default">
        <Controlled aria-label="Default" value={sample} />
      </Story.Section>
      <Story.Section title="Empty">
        <Controlled aria-label="Empty" value="" />
      </Story.Section>
      <Story.Section title="Compact, for a comment">
        <Controlled compact emoji aria-label="Comment" value="" />
      </Story.Section>
      <Story.Section title="Line numbers">
        <Controlled lineNumbers aria-label="Line numbers" value={sample} />
      </Story.Section>
      <Story.Section title="Alerts">
        <Controlled aria-label="Alerts" value={alerts} />
      </Story.Section>
      <Story.Section title="Read only">
        <MarkdownEditor readOnly aria-label="Read only" value={sample} />
      </Story.Section>
      <Story.Section title="Read only, with highlights">
        <Annotated />
      </Story.Section>
      <Story.Section title="Fill, scrolling in its parent">
        <View className="h-[280px]">
          <Controlled fill lineNumbers aria-label="Fill" value={sample} />
        </View>
      </Story.Section>
      <Story.Section title="Narrow frame">
        <View className="w-[320px]">
          <Controlled aria-label="Narrow" value={longContent} />
        </View>
      </Story.Section>
    </Story>
  ),
};

const contentOf = (canvasElement: HTMLElement): HTMLElement => {
  const content = canvasElement.querySelector<HTMLElement>(".cm-content");
  if (content === null) throw new Error("no editor content");
  return content;
};

const selectContents = (node: Node): void => {
  const range = document.createRange();
  range.selectNodeContents(node);
  const selection = document.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
};

export const MarkdownEditorFormatStory: ThisStory = {
  name: "MarkdownEditor Format From The Toolbar",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Format from the toolbar">
        <Controlled aria-label="Markdown" value="a title" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => {
      await expect(contentOf(canvasElement)).toHaveTextContent("a title");
    });
    await userEvent.click(canvas.getByRole("button", { name: "Heading 2" }));
    await waitFor(async () => {
      await expect(contentOf(canvasElement).textContent).toBe("## a title");
    });
    await expect(
      canvasElement.querySelector(".cm-line.md-h2"),
    ).toBeInTheDocument();
    // the editor takes the focus back, so typing goes on
    await expect(contentOf(canvasElement)).toHaveFocus();
  },
};

/** passages, not spans: a mark is split wherever the markdown's own are */
const markedPassages = (root: HTMLElement): number =>
  new Set(
    [...root.querySelectorAll<HTMLElement>(".cm-highlight")].map(
      (element) => element.dataset.highlightId,
    ),
  ).size;

/**
 * A read-only editor is not contenteditable: what is checked is that a
 * selection the browser makes in it still reaches the bubble, and that the
 * passage it comments is marked.
 */
export const MarkdownEditorAnnotateStory: ThisStory = {
  name: "MarkdownEditor Annotate A Selection",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Annotate a selection">
        <Annotated />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => {
      await expect(markedPassages(canvasElement)).toBe(2);
    });
    const line = [
      ...contentOf(canvasElement).querySelectorAll(".cm-line"),
    ].find((element) => element.textContent.startsWith("2."));
    if (line === undefined) throw new Error("no second step");
    selectContents(line);

    await userEvent.click(await canvas.findByText("Comment"));
    await waitFor(async () => {
      await expect(markedPassages(canvasElement)).toBe(3);
    });
    await expect(canvas.getByText("active: 3")).toBeVisible();
  },
};
