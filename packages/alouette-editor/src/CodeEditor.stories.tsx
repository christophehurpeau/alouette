import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Story, Text, View } from "alouette";
import type { ReactNode } from "react";
import { useState } from "react";
import { CodeEditor } from "./CodeEditor";
import type { CodeEditorProps } from "./CodeEditor.shared";
import type { CodeLanguage } from "./codeLanguage";
import { modShortcut } from "./storyShortcut";

type ThisStory = StoryObj<typeof CodeEditor>;

const samples: Record<CodeLanguage, string> = {
  css: "/* a card */\n.card {\n  color: #262626;\n  padding: 12px;\n}\n",
  html: '<!-- a link -->\n<a href="https://example.com">Example</a>\n',
  javascript:
    'export const greet = (name) => "Hello " + name;\ngreet("Ada");\n',
  json: '{\n  "name": "Ada",\n  "admin": true,\n  "visits": 42\n}\n',
  jsx: 'export const Hello = () => <Text className="text-sm">Hello</Text>;\n',
  markdown: "# Title\n\nSome **bold** text, shown as it is.\n",
  plain: "Any other file: no grammar, the text as it is.\n",
  tsx: "export const Hello = ({ name }: Props): ReactNode => (\n  <Text>{name}</Text>\n);\n",
  typescript:
    "// the answer\nexport const answer = async (question: string): Promise<number> => {\n  return 42;\n};\n",
  yaml: "# a workflow\non: push\njobs:\n  build:\n    steps: [checkout, test]\n",
};

const longCode = Array.from(
  { length: 40 },
  (_, index) => `const value${String(index + 1)} = ${String(index + 1)};`,
).join("\n");

function Controlled({
  value: initialValue,
  ...props
}: Omit<CodeEditorProps, "onChange">): ReactNode {
  const [value, setValue] = useState(initialValue);
  return <CodeEditor {...props} value={value} onChange={setValue} />;
}

export default {
  title: "alouette-editor/CodeEditor",
  component: CodeEditor,
  parameters: {
    componentSubtitle:
      "Code with syntax highlighting, bracket closing and search. A plain TextArea on native.",
  },
  argTypes: {
    value: { control: "text" },
    language: { control: "select", options: Object.keys(samples) },
    lineNumbers: { control: "boolean" },
    readOnly: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
} satisfies Meta<typeof CodeEditor>;

export const CodeEditorPreviewStory: ThisStory = {
  name: "CodeEditor Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "Code",
    language: "typescript",
    value: samples.typescript,
  },
  render: (args) => <Controlled {...args} />,
};

export const CodeEditorVariantsStory: ThisStory = {
  name: "CodeEditor Variants",
  render: () => (
    <Story>
      {(Object.keys(samples) as CodeLanguage[]).map((language) => (
        <Story.Section key={language} title={`Language: ${language}`}>
          <Controlled
            aria-label={language}
            language={language}
            value={samples[language]}
          />
        </Story.Section>
      ))}
      <Story.Section title="Empty">
        <Controlled aria-label="Empty" language="json" value="" />
      </Story.Section>
      <Story.Section title="Line numbers">
        <Controlled
          lineNumbers
          aria-label="Line numbers"
          language="json"
          value={samples.json}
        />
      </Story.Section>
      <Story.Section title="Read only">
        <CodeEditor
          readOnly
          aria-label="Read only"
          language="json"
          value={samples.json}
        />
      </Story.Section>
      <Story.Section title="Read only, fill">
        <View className="h-[120px]">
          <CodeEditor
            fill
            lineNumbers
            readOnly
            aria-label="Read only, fill"
            language="json"
            value={samples.json}
          />
        </View>
      </Story.Section>
      <Story.Section title="Invalid">
        <Controlled
          invalid
          aria-label="Invalid"
          language="json"
          value='{ "name": }'
        />
      </Story.Section>
      <Story.Section title="Disabled">
        <Controlled
          disabled
          aria-label="Disabled"
          language="json"
          value={samples.json}
        />
      </Story.Section>
      <Story.Section title="With highlights">
        <Controlled
          aria-label="With highlights"
          language="json"
          value={samples.json}
          highlights={[
            { id: "1", from: 4, to: 17 },
            { id: "2", from: 21, to: 34 },
          ]}
          activeHighlightId="2"
        />
      </Story.Section>
      <Story.Section title="Compared to another version">
        <Controlled
          lineNumbers
          aria-label="Compared to another version"
          language="typescript"
          compareTo={longCode}
          value={longCode
            .replace("value12 = 12", "value12 = 1200")
            .replace("const value30 = 30;\n", "")}
        />
      </Story.Section>
      <Story.Section title="Fill, scrolling in its parent">
        <View className="h-[200px]">
          <Controlled
            fill
            lineNumbers
            aria-label="Fill"
            language="typescript"
            value={longCode}
          />
        </View>
      </Story.Section>
      <Story.Section title="Narrow frame">
        <View className="w-[320px]">
          <Controlled
            lineNumbers
            aria-label="Narrow"
            language="typescript"
            value={samples.typescript}
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

const onChange = fn();
const onSaveShortcut = fn();

export const CodeEditorTypingStory: ThisStory = {
  name: "CodeEditor Typing And Saving",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Typing and saving">
        <CodeEditor
          aria-label="Code"
          language="json"
          value=""
          onChange={onChange}
          onSaveShortcut={onSaveShortcut}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onChange.mockClear();
    onSaveShortcut.mockClear();
    await userEvent.click(
      await within(canvasElement).findByRole("textbox", { name: "Code" }),
    );
    // `[[` types one bracket, which the editor closes
    await userEvent.keyboard("[[");
    await waitFor(async () => {
      await expect(onChange).toHaveBeenLastCalledWith("[]");
    });
    await userEvent.keyboard(modShortcut("s"));
    await waitFor(async () => {
      await expect(onSaveShortcut).toHaveBeenCalledTimes(1);
    });
  },
};

/** An app that renders each `value` late, as a slow screen or a remote store does. */
function LateValue(): ReactNode {
  const [value, setValue] = useState("one\r\n");
  return (
    <View className="gap-xs">
      <CodeEditor
        aria-label="Code"
        language="plain"
        value={value}
        cursor={4}
        onChange={(next) => {
          setTimeout(() => {
            setValue(next);
          }, 30);
        }}
      />
      <Text className="font-mono text-sm">{JSON.stringify(value)}</Text>
    </View>
  );
}

export const CodeEditorLateValueStory: ThisStory = {
  name: "CodeEditor Typing Ahead Of Its Value",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Typing ahead of its value">
        <LateValue />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: "Code" });
    await waitFor(async () => {
      await expect(editor).toHaveFocus();
    });
    await userEvent.keyboard("typed ahead");
    // nothing typed is lost, and the file keeps its line breaks
    await expect(
      await canvas.findByText(JSON.stringify("one\r\ntyped ahead")),
    ).toBeVisible();
    await expect(editor.querySelectorAll(".cm-line")).toHaveLength(2);
  },
};
