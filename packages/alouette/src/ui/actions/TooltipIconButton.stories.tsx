import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArchiveDuotoneIcon,
  ArchiveRegularIcon,
} from "alouette-icons/phosphor-icons/Archive";
import { BrowserRegularIcon } from "alouette-icons/phosphor-icons/Browser";
import { GitDiffRegularIcon } from "alouette-icons/phosphor-icons/GitDiff";
import { TerminalWindowRegularIcon } from "alouette-icons/phosphor-icons/TerminalWindow";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { TooltipIconButton } from "./TooltipIconButton";

type ThisStory = StoryObj<typeof TooltipIconButton>;

function verticalCenter(element: Element): number {
  const { top, bottom } = element.getBoundingClientRect();
  return (top + bottom) / 2;
}

export default {
  title: "alouette/Actions/TooltipIconButton",
  component: TooltipIconButton,
  parameters: {
    componentSubtitle:
      "An IconButton showing its label on hover and keyboard focus on web",
    docs: {
      description: {
        component: `Takes the props of \`IconButton\`. Its \`aria-label\` is shown in a \`Tooltip\` panel, so a sighted user learns what the button does without pressing it. The label already names the button, so it is not added as its description too: a screen reader reads it once.

A non-empty \`disabledReason\` disables the button and shows the reason instead, as its description, exactly as on \`IconButton\`.

\`tooltipSide\` picks the side the panel opens on, for the label and the reason alike: \`left\` for a strip of toggles pinned to the right edge of the screen, where a panel above would cover the neighbouring toggle. It falls back as \`Tooltip\`'s \`side\` does.

Native has no hover: it renders as a plain \`IconButton\`.

### Usage
~~~tsx
<TooltipIconButton
  icon={<ArchiveRegularIcon />}
  aria-label="Archive the project"
  onPress={archive}
/>
~~~`,
      },
    },
  },
} satisfies Meta<typeof TooltipIconButton>;

export const PreviewTooltipIconButtonStory: ThisStory = {
  name: "TooltipIconButton Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Archive the project", size: "md" },
  render: (args) => (
    <TooltipIconButton
      {...args}
      icon={<ArchiveRegularIcon />}
      activeIcon={<ArchiveDuotoneIcon />}
    />
  ),
};

export const TooltipIconButtonVariantsStory: ThisStory = {
  name: "TooltipIconButton Variants",
  render: () => (
    <Story>
      <Story.Section title="Enabled">
        <TooltipIconButton
          icon={<ArchiveRegularIcon />}
          activeIcon={<ArchiveDuotoneIcon />}
          aria-label="Archive the project"
        />
      </Story.Section>
      <Story.Section title="Disabled with a reason">
        <TooltipIconButton
          icon={<ArchiveRegularIcon />}
          aria-label="Archive the project"
          disabledReason="A deployment of this project is still running"
        />
      </Story.Section>
      <Story.Section title="Tooltip on the left">
        <View className="flex-row justify-end gap-xs">
          <TooltipIconButton
            tooltipSide="left"
            icon={<ArchiveRegularIcon />}
            aria-label="Archive the project"
          />
          <TooltipIconButton
            tooltipSide="left"
            icon={<ArchiveRegularIcon />}
            aria-label="Archive the project"
            disabledReason="A deployment of this project is still running"
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

/**
 * A strip of toggles pinned to the right edge of the screen: the label, and a
 * disabled toggle's reason, open on the left rather than over the
 * neighbouring toggle. Ends with the reason open, so it is snapshotted.
 */
export const TooltipIconButtonSideStripStory: ThisStory = {
  name: "TooltipIconButton Side Strip",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="h-screen flex-row justify-end">
      <View className="gap-xs border-l border-muted p-xs">
        <TooltipIconButton
          size="sm"
          variant="soft"
          tooltipSide="left"
          icon={<BrowserRegularIcon />}
          aria-label="Browser"
        />
        <TooltipIconButton
          size="sm"
          variant="soft"
          tooltipSide="left"
          icon={<TerminalWindowRegularIcon />}
          aria-label="Terminal"
        />
        <TooltipIconButton
          size="sm"
          variant="soft"
          tooltipSide="left"
          icon={<GitDiffRegularIcon />}
          aria-label="Diffs"
          disabledReason="Nothing to compare: the branch has no commit yet."
        />
      </View>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const terminal = canvas.getByRole("button", { name: "Terminal" });
    const diffs = canvas.getByRole("button", { name: "Diffs" });

    await userEvent.hover(terminal);
    const label = await screen.findByRole("tooltip", { hidden: true });
    await expect(label).toHaveTextContent("Terminal");
    await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(
      terminal.getBoundingClientRect().left,
    );
    await expect(verticalCenter(label)).toBeCloseTo(
      verticalCenter(terminal),
      0,
    );
    await userEvent.unhover(terminal);
    await waitFor(() =>
      expect(
        screen.queryByRole("tooltip", { hidden: true }),
      ).not.toBeInTheDocument(),
    );

    await userEvent.hover(diffs);
    const reason = await screen.findByRole("tooltip", { hidden: true });
    await expect(reason).toHaveTextContent(/^Nothing to compare/);
    await expect(reason.getBoundingClientRect().right).toBeLessThanOrEqual(
      diffs.getBoundingClientRect().left,
    );
    await expect(verticalCenter(reason)).toBeCloseTo(verticalCenter(diffs), 0);
  },
};

/**
 * The label on hover and keyboard focus, never as a description; the reason
 * of a disabled one as its description. In one mode so the names are unique.
 */
export const TooltipIconButtonInteractionStory: ThisStory = {
  name: "TooltipIconButton Interaction",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Hover and keyboard focus">
        <View className="flex-row gap-xs">
          <TooltipIconButton
            icon={<ArchiveRegularIcon />}
            aria-label="Archive the project"
          />
          <TooltipIconButton
            icon={<ArchiveRegularIcon />}
            aria-label="Archive the deployments"
            disabledReason="A deployment of this project is still running"
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Archive the project" });
    const disabledButton = canvas.getByRole("button", {
      name: "Archive the deployments",
    });
    const queryTooltip = (): HTMLElement | null =>
      screen.queryByRole("tooltip", { hidden: true });

    await expect(button).not.toHaveAttribute("aria-describedby");
    await expect(
      [...document.querySelectorAll("span[hidden]")].map(
        (span) => span.textContent,
      ),
    ).not.toContain("Archive the project");
    await expect(disabledButton).toBeDisabled();
    await expect(disabledButton).toHaveAccessibleDescription(
      "A deployment of this project is still running",
    );

    await userEvent.hover(button);
    await expect(
      await screen.findByRole("tooltip", { hidden: true }),
    ).toHaveTextContent("Archive the project");

    await userEvent.unhover(button);
    await waitFor(() => expect(queryTooltip()).not.toBeInTheDocument());

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(
      await screen.findByRole("tooltip", { hidden: true }),
    ).toHaveTextContent("Archive the project");
  },
};
