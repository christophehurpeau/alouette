import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArchiveDuotoneIcon,
  ArchiveRegularIcon,
} from "alouette-icons/phosphor-icons/Archive";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { TooltipIconButton } from "./TooltipIconButton";

type ThisStory = StoryObj<typeof TooltipIconButton>;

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
    </Story>
  ),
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
