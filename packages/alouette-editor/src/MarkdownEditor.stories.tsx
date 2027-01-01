import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Form,
  FormField,
  FormSubmitButton,
  Story,
  Text,
  TooltipIconButton,
  View,
} from "alouette";
import { PlusMinusRegularIcon } from "alouette-icons/phosphor-icons/PlusMinus";
import type { ReactNode } from "react";
import { useState } from "react";
import { MarkdownEditor } from "./MarkdownEditor";
import type {
  MarkdownEditorProps,
  MarkdownEditorToolbarContext,
} from "./MarkdownEditor.shared";
import type { EditorHighlight } from "./codemirror/highlights";
import { modShortcut } from "./storyShortcut";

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

const suggestion = "```suggestion\nconst answer = 42;\n```";

const renderSuggestionAction = ({
  disabled,
  insertBlock,
}: MarkdownEditorToolbarContext): ReactNode => (
  <TooltipIconButton
    icon={<PlusMinusRegularIcon />}
    aria-label="Suggest a change"
    disabled={disabled}
    variant="soft"
    size="sm"
    onPress={() => {
      insertBlock(suggestion);
    }}
  />
);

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
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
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
      <Story.Section title="With an action of the app in the toolbar">
        <Controlled
          compact
          aria-label="Review comment"
          value=""
          renderToolbarActions={renderSuggestionAction}
        />
      </Story.Section>
      <Story.Section title="Invalid">
        <Controlled compact invalid aria-label="Invalid" value="Too short" />
      </Story.Section>
      <Story.Section title="Disabled">
        <Controlled
          compact
          disabled
          aria-label="Disabled"
          value="Some **bold** text"
        />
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
      <Story.Section title="Fill, without line numbers">
        <View className="h-[280px]">
          <Controlled
            fill
            aria-label="Fill without line numbers"
            value={sample}
          />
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

/** The text of the document, a line per `.cm-line`: the DOM has no line breaks. */
const documentOf = (editor: HTMLElement): string =>
  [...editor.querySelectorAll(".cm-line")]
    .map((line) => line.textContent)
    .join("\n");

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
        <Controlled aria-label="Markdown" value={"one\ntwo"} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: "Markdown" });
    const press = (name: string): Promise<void> =>
      userEvent.click(canvas.getByRole("button", { name }));

    await userEvent.click(editor);
    await userEvent.keyboard(modShortcut("a"));
    await press("Bullet list");
    await expect(documentOf(editor)).toBe("- one\n- two");
    // the editor takes the focus back, so typing goes on
    await expect(editor).toHaveFocus();
    await press("Numbered list");
    await expect(documentOf(editor)).toBe("1. one\n2. two");
    await press("Numbered list");
    await expect(documentOf(editor)).toBe("one\ntwo");
    await press("Code block");
    await expect(documentOf(editor)).toBe("```\none\ntwo\n```");
    await press("Code block");
    await expect(documentOf(editor)).toBe("one\ntwo");
  },
};

export const MarkdownEditorToolbarActionStory: ThisStory = {
  name: "MarkdownEditor Action In The Toolbar",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Action in the toolbar">
        <Controlled
          compact
          aria-label="Review comment"
          value={"one\ntwo"}
          renderToolbarActions={renderSuggestionAction}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", {
      name: "Review comment",
    });
    const toolbar = canvas.getByRole("toolbar", { name: "Formatting" });

    await userEvent.click(editor);
    await userEvent.keyboard(modShortcut("a"));
    await userEvent.click(
      within(toolbar).getByRole("button", { name: "Suggest a change" }),
    );
    await expect(documentOf(editor)).toBe(`one\ntwo\n${suggestion}`);
    await expect(editor).toHaveFocus();
    await userEvent.keyboard(modShortcut("z"));
    await expect(documentOf(editor)).toBe("one\ntwo");
  },
};

export const MarkdownEditorToolbarKeyboardTestsStory: ThisStory = {
  name: "MarkdownEditor Toolbar Keyboard Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Toolbar with the keyboard">
        <Controlled
          compact
          aria-label="Review comment"
          value="one"
          renderToolbarActions={renderSuggestionAction}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", {
      name: "Review comment",
    });
    const button = (name: string): HTMLElement =>
      canvas.getByRole("button", { name });

    button("Heading 1").focus();
    // the app's own action is reached as the others
    await userEvent.keyboard("{End}");
    await expect(button("Suggest a change")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(button("Heading 1")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(button("Heading 2")).toHaveFocus();

    // one Tab stop: the next one is the text
    await userEvent.tab();
    await expect(editor).toHaveFocus();
    button("Heading 2").focus();
    await userEvent.keyboard("{Enter}");
    await expect(documentOf(editor)).toBe("## one");
    await expect(editor).toHaveFocus();
  },
};

export const MarkdownEditorSearchStory: ThisStory = {
  name: "MarkdownEditor Search",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <Story>
      <Story.Section title="Search">
        <Controlled compact aria-label="Searched" value={steps} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editors = await canvas.findAllByRole("textbox", { name: "Searched" });
    for (const [index, editor] of editors.entries()) {
      await userEvent.click(editor);
      await userEvent.keyboard(modShortcut("f"));
      const fields = await canvas.findAllByRole("textbox", { name: "Find" });
      const field = fields[index]!;
      await userEvent.type(field, "hello");
      const { color, backgroundColor } = getComputedStyle(field);
      await expect(color).not.toBe(backgroundColor);
    }
    await waitFor(async () => {
      await expect(
        canvasElement.querySelectorAll(".cm-searchMatch"),
      ).toHaveLength(4);
    });
  },
};

function Reconfigured(): ReactNode {
  const [value, setValue] = useState("draft");
  const [reviewing, setReviewing] = useState(false);
  return (
    <View className="gap-xs">
      <Button
        text="Toggle review"
        onPress={() => {
          setReviewing(!reviewing);
        }}
      />
      <MarkdownEditor
        compact
        aria-label={value === "draft" ? "Saved" : "Unsaved"}
        readOnly={reviewing}
        lineNumbers={reviewing}
        value={value}
        onChange={setValue}
      />
    </View>
  );
}

/** A name that follows what is typed must not cost the focus, nor a review the undo history. */
export const MarkdownEditorReconfiguredStory: ThisStory = {
  name: "MarkdownEditor Reconfigured In Place",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Reconfigured in place">
        <Reconfigured />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: "Saved" });
    await userEvent.click(editor);
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("ed");
    await waitFor(async () => {
      await expect(editor).toHaveAccessibleName("Unsaved");
    });
    await expect(editor).toHaveFocus();
    await expect(documentOf(editor)).toBe("drafted");

    const toggle = canvas.getByRole("button", { name: "Toggle review" });
    await userEvent.click(toggle);
    await waitFor(async () => {
      await expect(editor).toHaveAttribute("aria-readonly", "true");
    });
    // the keyboard still reaches a text that is not contenteditable
    editor.focus();
    await expect(editor).toHaveFocus();

    await userEvent.click(toggle);
    await waitFor(async () => {
      await expect(editor).toHaveAttribute("contenteditable", "true");
    });
    await userEvent.click(editor);
    await userEvent.keyboard(modShortcut("z"));
    await waitFor(async () => {
      await expect(documentOf(editor)).toBe("draft");
    });
  },
};

const onSubmit = fn();

export const MarkdownEditorInFormStory: ThisStory = {
  name: "MarkdownEditor In A Form",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="In a form">
        <Form<{ description: string }>
          defaultValues={{ description: "" }}
          render={({ control, submit }) => (
            <View className="gap-m">
              <FormField
                control={control}
                name="description"
                label="Description"
                required="Describe the change"
                render={({
                  field,
                  labelId,
                  describedBy,
                  invalid,
                  required,
                }) => (
                  <MarkdownEditor
                    {...field}
                    compact
                    aria-labelledby={labelId}
                    aria-describedby={describedBy}
                    aria-required={required}
                    invalid={invalid}
                  />
                )}
              />
              <FormSubmitButton
                label="Publish"
                expectedDurationMs={100}
                errorToMessage={() => "Fix the errors above."}
                onPress={submit}
              />
            </View>
          )}
          onSubmit={onSubmit}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onSubmit.mockClear();
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: /Description/ });
    await expect(editor).toHaveAttribute("aria-required", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Publish" }));
    await waitFor(async () => {
      await expect(editor).toHaveAttribute("aria-invalid", "true");
    });
    await expect(editor).toHaveAccessibleDescription(/Describe the change/);
    await expect(onSubmit).not.toHaveBeenCalled();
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
    const editor = await canvas.findByRole("textbox", { name: "Plan" });
    await waitFor(async () => {
      await expect(markedPassages(editor)).toBe(2);
    });
    const line = [...editor.querySelectorAll(".cm-line")].find((element) =>
      element.textContent.startsWith("2."),
    );
    if (line === undefined) throw new Error("no second step");
    selectContents(line);

    await userEvent.click(await canvas.findByText("Comment"));
    await waitFor(async () => {
      await expect(markedPassages(editor)).toBe(3);
    });
    await expect(canvas.getByText("active: 3")).toBeVisible();

    document.getSelection()?.removeAllRanges();
    const first = editor.querySelector('[data-highlight-id="1"]');
    if (first === null) throw new Error("no first passage");
    await userEvent.click(first);
    await expect(await canvas.findByText("active: 1")).toBeVisible();
    // the void after the last word is the line's, not the passage ending there
    await userEvent.click(line);
    await expect(canvas.getByText("active: 1")).toBeVisible();
  },
};
