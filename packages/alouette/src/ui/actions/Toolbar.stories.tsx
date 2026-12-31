import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArchiveRegularIcon } from "alouette-icons/phosphor-icons/Archive";
import { ArrowUUpLeftRegularIcon } from "alouette-icons/phosphor-icons/ArrowUUpLeft";
import { ArrowUUpRightRegularIcon } from "alouette-icons/phosphor-icons/ArrowUUpRight";
import { CursorRegularIcon } from "alouette-icons/phosphor-icons/Cursor";
import { DotsThreeVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsThreeVertical";
import { DownloadSimpleRegularIcon } from "alouette-icons/phosphor-icons/DownloadSimple";
import { HandRegularIcon } from "alouette-icons/phosphor-icons/Hand";
import { LinkSimpleRegularIcon } from "alouette-icons/phosphor-icons/LinkSimple";
import { ListBulletsRegularIcon } from "alouette-icons/phosphor-icons/ListBullets";
import { ListNumbersRegularIcon } from "alouette-icons/phosphor-icons/ListNumbers";
import { QuotesRegularIcon } from "alouette-icons/phosphor-icons/Quotes";
import { RectangleRegularIcon } from "alouette-icons/phosphor-icons/Rectangle";
import { TextAlignCenterRegularIcon } from "alouette-icons/phosphor-icons/TextAlignCenter";
import { TextAlignLeftRegularIcon } from "alouette-icons/phosphor-icons/TextAlignLeft";
import { TextAlignRightRegularIcon } from "alouette-icons/phosphor-icons/TextAlignRight";
import { TextBRegularIcon } from "alouette-icons/phosphor-icons/TextB";
import { TextItalicRegularIcon } from "alouette-icons/phosphor-icons/TextItalic";
import { TextStrikethroughRegularIcon } from "alouette-icons/phosphor-icons/TextStrikethrough";
import { TextTRegularIcon } from "alouette-icons/phosphor-icons/TextT";
import { type ReactNode, useState } from "react";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { InputText } from "../inputs/InputText";
import { RadioButton } from "../inputs/RadioButton";
import { RadioButtonGroup } from "../inputs/RadioButtonGroup";
import type { SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { Menu } from "./Menu";
import { MenuItem } from "./MenuItem";
import { ToggleButton } from "./ToggleButton";
import { Toolbar } from "./Toolbar";
import { ToolbarGroup } from "./ToolbarGroup";
import { ToolbarSeparator } from "./ToolbarSeparator";
import { TooltipIconButton } from "./TooltipIconButton";

type ThisStory = StoryObj<typeof Toolbar>;

export default {
  title: "alouette/Actions/Toolbar",
  component: Toolbar,
  parameters: {
    componentSubtitle:
      "The controls acting on one thing: a text, a selection, a table",
    docs: {
      description: {
        component: `### Keyboard
On web the bar is one Tab stop, whatever it holds. Left / Right (Up / Down in a vertical bar) move between its controls, wrapping, and Home / End reach the first and the last. Tabbing back in returns to the control last used, and a disabled control is skipped. Moving never runs a control.

A control keeps the keys it needs: a \`Menu\` trigger opens with Enter or Space, a radio group selects with the arrows across the bar (Up / Down in a horizontal one), and a text field keeps the arrows for its caret until it reaches the end of the text.

Native has no keyboard: the same layout, announced as a toolbar.

### Layout
Any control goes in as it is. \`ToolbarGroup\` brings related ones closer and \`ToolbarSeparator\` rules a line between two groups. The bar draws no surface of its own, and scrolls sideways when it is too narrow, fading the edge its controls go on past (not on iOS). In a row beside other content, give it \`flex-1\` or \`shrink\`.

### Usage
~~~tsx
<Toolbar aria-label="Formatting">
  <ToolbarGroup>
    <TooltipIconButton variant="soft" icon={<TextBRegularIcon />} aria-label="Bold" onPress={toggleBold} />
    <TooltipIconButton variant="soft" icon={<TextItalicRegularIcon />} aria-label="Italic" onPress={toggleItalic} />
  </ToolbarGroup>
  <ToolbarSeparator />
  <TooltipIconButton variant="soft" icon={<LinkSimpleRegularIcon />} aria-label="Link" onPress={insertLink} />
</Toolbar>
~~~

The actions ending a dialog or a form are a \`DecisionBar\`, and a single choice is a \`RadioButtonGroup\`.`,
      },
    },
  },
} satisfies Meta<typeof Toolbar>;

interface ToolProps {
  icon: SVGIconElement;
  label: string;
  disabled?: boolean;
  onPress?: () => void;
}

function Tool({ icon, label, disabled, onPress = fn() }: ToolProps): ReactNode {
  return (
    <TooltipIconButton
      variant="soft"
      icon={icon}
      aria-label={label}
      disabled={disabled}
      onPress={onPress}
    />
  );
}

function HistoryTools(): ReactNode {
  return (
    <ToolbarGroup>
      <Tool icon={<ArrowUUpLeftRegularIcon />} label="Undo" />
      <Tool disabled icon={<ArrowUUpRightRegularIcon />} label="Redo" />
    </ToolbarGroup>
  );
}

function InlineTools(): ReactNode {
  return (
    <ToolbarGroup>
      <Tool icon={<TextBRegularIcon />} label="Bold" />
      <Tool icon={<TextItalicRegularIcon />} label="Italic" />
      <Tool icon={<TextStrikethroughRegularIcon />} label="Strikethrough" />
      <Tool icon={<LinkSimpleRegularIcon />} label="Link" />
    </ToolbarGroup>
  );
}

function BlockTools(): ReactNode {
  return (
    <ToolbarGroup>
      <Tool icon={<ListBulletsRegularIcon />} label="Bullet list" />
      <Tool icon={<ListNumbersRegularIcon />} label="Numbered list" />
      <Tool icon={<QuotesRegularIcon />} label="Quote" />
    </ToolbarGroup>
  );
}

function FormattingToolbar(): ReactNode {
  return (
    <Toolbar aria-label="Formatting">
      <HistoryTools />
      <ToolbarSeparator />
      <InlineTools />
      <ToolbarSeparator />
      <BlockTools />
    </Toolbar>
  );
}

function AlignmentChoice(): ReactNode {
  return (
    <RadioButtonGroup aria-label="Alignment" variant="icon" defaultValue="left">
      <RadioButton
        value="left"
        label="Align left"
        icon={<TextAlignLeftRegularIcon />}
      />
      <RadioButton
        value="center"
        label="Align center"
        icon={<TextAlignCenterRegularIcon />}
      />
      <RadioButton
        value="right"
        label="Align right"
        icon={<TextAlignRightRegularIcon />}
      />
    </RadioButtonGroup>
  );
}

function MoreMenu(): ReactNode {
  return (
    <Menu
      label="More actions"
      render={(trigger) => (
        <IconButton
          variant="soft"
          icon={<DotsThreeVerticalRegularIcon />}
          aria-label="More actions"
          {...trigger}
        />
      )}
    >
      <MenuItem label="Duplicate" onPress={fn()} />
      <MenuItem label="Move to octo-org" onPress={fn()} />
    </Menu>
  );
}

function SelectionToolbar(): ReactNode {
  return (
    <Toolbar aria-label="Selected deployments">
      <Button
        accent="neutral"
        icon={<ArchiveRegularIcon />}
        text="Archive"
        onPress={fn()}
      />
      <Button
        accent="neutral"
        icon={<DownloadSimpleRegularIcon />}
        text="Download logs"
        onPress={fn()}
      />
      <MoreMenu />
    </Toolbar>
  );
}

interface LogsToolbarProps {
  className?: string;
}

function LogsToolbar({ className }: LogsToolbarProps): ReactNode {
  return (
    <Toolbar aria-label="Log display" className={className}>
      <ToggleButton defaultPressed text="Wrap lines" />
      <ToggleButton text="Timestamps" />
      <ToolbarSeparator />
      <Tool icon={<DownloadSimpleRegularIcon />} label="Download logs" />
    </Toolbar>
  );
}

function DrawingToolbar(): ReactNode {
  return (
    <Toolbar aria-label="Drawing" orientation="vertical">
      <ToolbarGroup>
        <Tool icon={<CursorRegularIcon />} label="Select" />
        <Tool icon={<HandRegularIcon />} label="Pan" />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup>
        <Tool icon={<RectangleRegularIcon />} label="Rectangle" />
        <Tool icon={<TextTRegularIcon />} label="Text" />
      </ToolbarGroup>
    </Toolbar>
  );
}

export const ToolbarPreviewStory: ThisStory = {
  name: "Toolbar Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Formatting", orientation: "horizontal" },
  render: (args) => (
    <Toolbar {...args}>
      <HistoryTools />
      <ToolbarSeparator />
      <InlineTools />
      <ToolbarSeparator />
      <BlockTools />
    </Toolbar>
  ),
};

export const ToolbarVariantsStory: ThisStory = {
  name: "Toolbar Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Groups, separators, a disabled control">
        <FormattingToolbar />
      </Story.Section>

      <Story.Section withSurface title="Buttons and a menu">
        <SelectionToolbar />
      </Story.Section>

      <Story.Section withSurface title="Toggle buttons">
        <LogsToolbar />
      </Story.Section>

      <Story.Section withSurface title="A choice and a field">
        <Toolbar aria-label="Page">
          <AlignmentChoice />
          <ToolbarSeparator />
          <View className="w-[180px]">
            <InputText aria-label="Page title" defaultValue="Release notes" />
          </View>
          <ToolbarSeparator />
          <MoreMenu />
        </Toolbar>
      </Story.Section>

      <Story.Section title="On a lowered ground">
        <Box className="surface lowered surface-xs">
          <FormattingToolbar />
        </Box>
      </Story.Section>

      <Story.Section title="In the header of a card">
        <Box className="surface surface-sm flex-row items-center gap-m">
          <Text className="font-heading-bold text-lg">Production</Text>
          <LogsToolbar className="flex-1" />
        </Box>
      </Story.Section>

      <Story.Section title="The last group at the end of the bar">
        <Box className="surface surface-sm">
          <Toolbar aria-label="Document">
            <InlineTools />
            <ToolbarGroup className="ml-auto">
              <Button accent="neutral" text="Preview" onPress={fn()} />
              <MoreMenu />
            </ToolbarGroup>
          </Toolbar>
        </Box>
      </Story.Section>

      <Story.Section title="Vertical">
        <Box className="surface surface-xs self-start">
          <DrawingToolbar />
        </Box>
      </Story.Section>

      <Story.Section title="Narrow width">
        <View className="w-[320px] gap-m">
          <Box className="surface surface-sm">
            <FormattingToolbar />
          </Box>
          <Box className="surface surface-sm">
            <SelectionToolbar />
          </Box>
          <Box className="surface surface-sm flex-row items-center gap-m">
            <Text className="font-heading-bold text-lg">Production</Text>
            <LogsToolbar className="flex-1" />
          </Box>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Compact density">
        <DensityScope density="compact">
          <FormattingToolbar />
          <LogsToolbar />
          <DrawingToolbar />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

function tabStopsOf(toolbar: HTMLElement): (string | null)[] {
  return [
    ...toolbar.querySelectorAll<HTMLElement>('[role][tabindex="0"], input'),
  ]
    .filter((element) => element.tabIndex === 0)
    .map((element) => element.getAttribute("aria-label"));
}

export const ToolbarKeyboardTestsStory: ThisStory = {
  name: "Toolbar Keyboard Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Horizontal">
        <Button accent="neutral" text="Before" />
        <FormattingToolbar />
        <Button accent="neutral" text="After" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toolbar = canvas.getByRole("toolbar", { name: "Formatting" });
    const tool = (name: string): HTMLElement =>
      within(toolbar).getByRole("button", { name });

    await expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");
    await expect(within(toolbar).getAllByRole("group")).toHaveLength(3);
    for (const separator of within(toolbar).getAllByRole("separator")) {
      await expect(separator).toHaveAttribute("aria-orientation", "vertical");
    }

    // The bar is as tall as its controls, which are full touch targets.
    await expect(toolbar.getBoundingClientRect().height).toBe(44);
    await expect(tool("Bold").getBoundingClientRect().height).toBe(44);
    await expect(tool("Undo").getBoundingClientRect().left).toBe(
      toolbar.getBoundingClientRect().left,
    );

    await expect(tabStopsOf(toolbar)).toEqual(["Undo"]);

    canvas.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    await expect(tool("Undo")).toHaveFocus();

    // Redo is disabled.
    await userEvent.keyboard("{ArrowRight}");
    await expect(tool("Bold")).toHaveFocus();
    await expect(tabStopsOf(toolbar)).toEqual(["Bold"]);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(tool("Undo")).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    await expect(tool("Quote")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tool("Undo")).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(tool("Quote")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(tool("Undo")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(tool("Undo")).toHaveFocus();

    // One stop: Tab leaves, and Shift+Tab comes back to where it was.
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(tool("Italic")).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(tool("Italic")).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole("button", { name: "Before" })).toHaveFocus();

    // A press moves the stop as the arrows do.
    await userEvent.click(tool("Link"));
    await expect(tabStopsOf(toolbar)).toEqual(["Link"]);
  },
};

export const ToolbarVerticalTestsStory: ThisStory = {
  name: "Toolbar Vertical Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Vertical">
        <DrawingToolbar />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const toolbar = within(canvasElement).getByRole("toolbar", {
      name: "Drawing",
    });
    const tool = (name: string): HTMLElement =>
      within(toolbar).getByRole("button", { name });

    await expect(toolbar).toHaveAttribute("aria-orientation", "vertical");
    await expect(within(toolbar).getByRole("separator")).toHaveAttribute(
      "aria-orientation",
      "horizontal",
    );
    await expect(toolbar.getBoundingClientRect().width).toBe(44);

    await userEvent.tab();
    await expect(tool("Select")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(tool("Rectangle")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tool("Rectangle")).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(tool("Pan")).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(tool("Text")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(tool("Select")).toHaveFocus();
  },
};

function ExhaustedUndoToolbar(): ReactNode {
  const [count, setCount] = useState(1);
  return (
    <Toolbar aria-label="History">
      <Tool icon={<ListBulletsRegularIcon />} label="Bullet list" />
      <Tool
        icon={<ArrowUUpLeftRegularIcon />}
        label="Undo"
        disabled={count === 0}
        onPress={() => {
          setCount(count - 1);
        }}
      />
      <Tool icon={<TextBRegularIcon />} label="Bold" />
    </Toolbar>
  );
}

/** The control last used is disabled by its own press: the next one takes over. */
export const ToolbarDisabledAfterPressTestsStory: ThisStory = {
  name: "Toolbar Disabled After Press Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Undo with nothing left to undo">
        <ExhaustedUndoToolbar />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const toolbar = within(canvasElement).getByRole("toolbar", {
      name: "History",
    });
    const undo = within(toolbar).getByRole("button", { name: "Undo" });
    undo.focus();
    await expect(tabStopsOf(toolbar)).toEqual(["Undo"]);
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(undo).toBeDisabled());
    await waitFor(() => expect(tabStopsOf(toolbar)).toEqual(["Bold"]));
  },
};

/** The tab stop is hidden or disabled from outside the bar, whose size stays. */
export const ToolbarUnreachableTabStopTestsStory: ThisStory = {
  name: "Toolbar Unreachable Tab Stop Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Tab stop hidden, then disabled">
        <FormattingToolbar />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const toolbar = within(canvasElement).getByRole("toolbar", {
      name: "Formatting",
    });
    const [history] = within(toolbar).getAllByRole("group");
    const bold = within(toolbar).getByRole("button", { name: "Bold" });
    await expect(tabStopsOf(toolbar)).toEqual(["Undo"]);

    // Still laid out, but it cannot take the focus.
    history!.style.visibility = "hidden";
    await waitFor(() => expect(tabStopsOf(toolbar)).toEqual(["Bold"]));
    history!.style.visibility = "";
    await waitFor(() => expect(tabStopsOf(toolbar)).toEqual(["Undo"]));
    history!.style.display = "none";
    await waitFor(() => expect(tabStopsOf(toolbar)).toEqual(["Bold"]));

    // As a link does, which has no `disabled` to leave the Tab order with.
    bold.setAttribute("aria-disabled", "true");
    await waitFor(() => expect(tabStopsOf(toolbar)).toEqual(["Italic"]));

    // A bar hidden as a whole is still a Tab stop once shown again.
    const card = toolbar.parentElement!;
    card.style.visibility = "hidden";
    bold.removeAttribute("aria-disabled");
    await new Promise(requestAnimationFrame);
    card.style.visibility = "";
    await expect(tabStopsOf(toolbar)).toEqual(["Bold"]);

    // Its stop disabled meanwhile, it comes back with another.
    card.style.visibility = "hidden";
    bold.setAttribute("aria-disabled", "true");
    await new Promise(requestAnimationFrame);
    card.style.visibility = "";
    await expect(tabStopsOf(toolbar)).toEqual(["Italic"]);

    // Nothing left to reach: the bar leaves the Tab order.
    for (const button of within(toolbar).getAllByRole("button")) {
      button.setAttribute("aria-disabled", "true");
    }
    await waitFor(() => expect(tabStopsOf(toolbar)).toEqual([]));
  },
};

/** The controls that need keys of their own: a radio group, a field, a menu. */
export const ToolbarNestedControlsTestsStory: ThisStory = {
  name: "Toolbar Nested Controls Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Nested controls">
        <Toolbar aria-label="Page">
          <AlignmentChoice />
          <View className="w-[180px]">
            <InputText aria-label="Page title" defaultValue="Notes" />
          </View>
          <MoreMenu />
        </Toolbar>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toolbar = canvas.getByRole("toolbar", { name: "Page" });
    const left = canvas.getByRole("radio", { name: "Align left" });
    const center = canvas.getByRole("radio", { name: "Align center" });
    const right = canvas.getByRole("radio", { name: "Align right" });
    const title = canvas.getByRole<HTMLInputElement>("textbox", {
      name: "Page title",
    });
    const more = canvas.getByRole("button", { name: "More actions" });

    // Along the bar the focus moves without selecting; across it, the group
    // selects as it does on its own.
    await userEvent.tab();
    await expect(left).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(center).toHaveFocus();
    await expect(left).toBeChecked();
    await userEvent.keyboard("{ArrowDown}");
    await expect(right).toHaveFocus();
    await expect(right).toBeChecked();
    await waitFor(() => expect(tabStopsOf(toolbar)).toEqual(["Align right"]));

    // The caret has the arrows, Home and End until the end of the text.
    await userEvent.keyboard("{ArrowRight}");
    await expect(title).toHaveFocus();
    title.setSelectionRange(4, 4);
    await userEvent.keyboard("{ArrowRight}");
    await expect(title).toHaveFocus();
    await expect(title.selectionStart).toBe(5);
    await userEvent.keyboard("{Home}");
    await expect(title).toHaveFocus();
    await userEvent.keyboard("{End}{ArrowRight}");
    await expect(more).toHaveFocus();
    await waitFor(() => expect(tabStopsOf(toolbar)).toEqual(["More actions"]));

    await userEvent.keyboard("{Enter}");
    const menu = await screen.findByRole("menu", { name: "More actions" });
    finishAnimations();
    const [duplicate, move] = within(menu).getAllByRole("menuitem");
    await expect(duplicate).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(move).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(more).toHaveFocus());

    await userEvent.keyboard("{ArrowRight}");
    await expect(left).toHaveFocus();
  },
};

/**
 * Narrower than its controls, the bar keeps one line and scrolls to the
 * control the keyboard reaches. Ends scrolled to its end.
 */
export const ToolbarNarrowStory: ThisStory = {
  name: "Toolbar Narrow",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Scrolled to the last control">
        <Box className="surface surface-sm w-[320px]">
          <FormattingToolbar />
        </Box>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const toolbar = within(canvasElement).getByRole("toolbar", {
      name: "Formatting",
    });
    const undo = within(toolbar).getByRole("button", { name: "Undo" });
    const quote = within(toolbar).getByRole("button", { name: "Quote" });
    const rightOf = (element: HTMLElement): number =>
      element.getBoundingClientRect().right;

    await expect(rightOf(quote)).toBeGreaterThan(rightOf(toolbar));
    await expect(quote.getBoundingClientRect().top).toBe(
      undo.getBoundingClientRect().top,
    );

    // The keyboard brings a control clear of the faded edge.
    const link = within(toolbar).getByRole("button", { name: "Link" });
    link.focus();
    await waitFor(() =>
      expect(rightOf(link)).toBeLessThanOrEqual(rightOf(toolbar) - 24),
    );

    await userEvent.keyboard("{End}");
    await expect(quote).toHaveFocus();
    await waitFor(() =>
      expect(rightOf(quote)).toBeLessThanOrEqual(rightOf(toolbar) + 1),
    );
    // The label of the control left behind has faded out.
    await waitFor(() =>
      expect(screen.queryByText("Link")).not.toBeInTheDocument(),
    );
  },
};
