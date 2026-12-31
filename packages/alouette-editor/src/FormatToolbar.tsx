import type { StateCommand } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";
import type { SVGIconElement } from "alouette";
import { Toolbar, ToolbarGroup, TooltipIconButton } from "alouette";
import { CodeRegularIcon } from "alouette-icons/phosphor-icons/Code";
import { CodeBlockRegularIcon } from "alouette-icons/phosphor-icons/CodeBlock";
import { LinkSimpleRegularIcon } from "alouette-icons/phosphor-icons/LinkSimple";
import { ListBulletsRegularIcon } from "alouette-icons/phosphor-icons/ListBullets";
import { ListChecksRegularIcon } from "alouette-icons/phosphor-icons/ListChecks";
import { ListNumbersRegularIcon } from "alouette-icons/phosphor-icons/ListNumbers";
import { QuotesRegularIcon } from "alouette-icons/phosphor-icons/Quotes";
import { TextBRegularIcon } from "alouette-icons/phosphor-icons/TextB";
import { TextHOneRegularIcon } from "alouette-icons/phosphor-icons/TextHOne";
import { TextHThreeRegularIcon } from "alouette-icons/phosphor-icons/TextHThree";
import { TextHTwoRegularIcon } from "alouette-icons/phosphor-icons/TextHTwo";
import { TextItalicRegularIcon } from "alouette-icons/phosphor-icons/TextItalic";
import { TextStrikethroughRegularIcon } from "alouette-icons/phosphor-icons/TextStrikethrough";
import type { ReactNode } from "react";
import type {
  MarkdownEditorLabels,
  MarkdownEditorProps,
} from "./MarkdownEditor.shared";
import {
  insertBlock,
  setLineType,
  toggleCodeBlock,
  toggleInlineFormat,
} from "./codemirror/commands";
import { useShortcutLabel } from "./useShortcutLabel";

const defaultLabels: MarkdownEditorLabels = {
  toolbar: "Formatting",
  heading1: "Heading 1",
  heading2: "Heading 2",
  heading3: "Heading 3",
  bulletList: "Bullet list",
  numberedList: "Numbered list",
  taskList: "Task list",
  quote: "Quote",
  codeBlock: "Code block",
  bold: "Bold",
  italic: "Italic",
  strikethrough: "Strikethrough",
  inlineCode: "Inline code",
  link: "Link",
};

interface FormatButtonProps {
  icon: SVGIconElement;
  label: string;
  command: StateCommand;
  view: EditorView | null;
  disabled: boolean;
}

/** Runs on the editor's own selection, then gives the focus back to it. */
function FormatButton({
  icon,
  label,
  command,
  view,
  disabled,
}: FormatButtonProps): ReactNode {
  return (
    <TooltipIconButton
      icon={icon}
      aria-label={label}
      disabled={disabled}
      variant="soft"
      size="sm"
      onPress={() => {
        if (view === null) return;
        command(view);
        view.focus();
      }}
    />
  );
}

interface FormatToolbarProps {
  view: EditorView | null;
  disabled: boolean;
  labels?: Partial<MarkdownEditorLabels>;
  renderActions?: MarkdownEditorProps["renderToolbarActions"];
  className: string;
}

export function FormatToolbar({
  view,
  disabled,
  labels: customLabels,
  renderActions,
  className,
}: FormatToolbarProps): ReactNode {
  const labels = { ...defaultLabels, ...customLabels };
  const withShortcut = useShortcutLabel();
  const button = { view, disabled };
  return (
    <Toolbar aria-label={labels.toolbar} className={className}>
      <ToolbarGroup>
        <FormatButton
          {...button}
          icon={<TextHOneRegularIcon />}
          label={labels.heading1}
          command={setLineType("h1")}
        />
        <FormatButton
          {...button}
          icon={<TextHTwoRegularIcon />}
          label={labels.heading2}
          command={setLineType("h2")}
        />
        <FormatButton
          {...button}
          icon={<TextHThreeRegularIcon />}
          label={labels.heading3}
          command={setLineType("h3")}
        />
        <FormatButton
          {...button}
          icon={<ListBulletsRegularIcon />}
          label={labels.bulletList}
          command={setLineType("ul")}
        />
        <FormatButton
          {...button}
          icon={<ListNumbersRegularIcon />}
          label={labels.numberedList}
          command={setLineType("ol")}
        />
        <FormatButton
          {...button}
          icon={<ListChecksRegularIcon />}
          label={labels.taskList}
          command={setLineType("task")}
        />
        <FormatButton
          {...button}
          icon={<QuotesRegularIcon />}
          label={labels.quote}
          command={setLineType("quote")}
        />
        <FormatButton
          {...button}
          icon={<CodeBlockRegularIcon />}
          label={labels.codeBlock}
          command={toggleCodeBlock}
        />
      </ToolbarGroup>
      {/* the groups apart by space, not by a `ToolbarSeparator` */}
      <ToolbarGroup className="ml-sm">
        <FormatButton
          {...button}
          icon={<TextBRegularIcon />}
          label={withShortcut(labels.bold, "B")}
          command={toggleInlineFormat("bold")}
        />
        <FormatButton
          {...button}
          icon={<TextItalicRegularIcon />}
          label={withShortcut(labels.italic, "I")}
          command={toggleInlineFormat("italic")}
        />
        <FormatButton
          {...button}
          icon={<TextStrikethroughRegularIcon />}
          label={withShortcut(labels.strikethrough, "X", { shift: true })}
          command={toggleInlineFormat("strikethrough")}
        />
        <FormatButton
          {...button}
          icon={<CodeRegularIcon />}
          label={withShortcut(labels.inlineCode, "E")}
          command={toggleInlineFormat("code")}
        />
        <FormatButton
          {...button}
          icon={<LinkSimpleRegularIcon />}
          label={withShortcut(labels.link, "K")}
          command={toggleInlineFormat("link")}
        />
      </ToolbarGroup>
      {renderActions === undefined ? null : (
        <ToolbarGroup className="ml-sm">
          {renderActions({
            disabled,
            insertBlock: (text) => {
              if (view === null) return;
              insertBlock(text)(view);
              view.focus();
            },
          })}
        </ToolbarGroup>
      )}
    </Toolbar>
  );
}
