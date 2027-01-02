import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArchiveDuotoneIcon,
  ArchiveRegularIcon,
} from "alouette-icons/phosphor-icons/Archive";
import { BrowserRegularIcon } from "alouette-icons/phosphor-icons/Browser";
import { FunnelRegularIcon } from "alouette-icons/phosphor-icons/Funnel";
import { GitDiffRegularIcon } from "alouette-icons/phosphor-icons/GitDiff";
import { GitPullRequestRegularIcon } from "alouette-icons/phosphor-icons/GitPullRequest";
import { SortAscendingRegularIcon } from "alouette-icons/phosphor-icons/SortAscending";
import { TerminalWindowRegularIcon } from "alouette-icons/phosphor-icons/TerminalWindow";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { IconButton } from "../actions/IconButton";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { Tooltip } from "./Tooltip";

type ThisStory = StoryObj<typeof Tooltip>;

export default {
  title: "alouette/Containers/Tooltip",
  component: Tooltip,
  parameters: {
    componentSubtitle:
      "Describes an element, shown above it on hover and keyboard focus on web",
    docs: {
      description: {
        component: `\`render\` returns the described element and spreads the trigger props onto it: \`aria-describedby\` on web, \`accessibilityHint\` on native, so the content is read with the element whether or not the panel is shown. Native has no hover and shows no panel.

The panel opens on hover and on keyboard focus (never on a click, which leaves the focus behind), and \`Escape\` closes it.

For a disabled button, pass \`disabledReason\` to \`Button\`, \`IconButton\` or \`ActionButton\` instead: it disables the button, describes it with the reason and renders this tooltip, shown on hover since a disabled button takes no focus.

The handlers sit on the described element itself, so spread \`triggerProps\` last, or merge them with \`mergeTooltipTriggerProps(ownProps, triggerProps)\` to keep the element's own \`aria-describedby\` and handlers. \`content={null}\` renders the element alone, in the same tree. \`describes={false}\` shows the panel without describing the element, for content its accessible name already carries (\`TooltipIconButton\`). The panel opens above the element, or below it when there is no room above, and lines up with its right edge near the right of the viewport.

\`side\` asks for a side: \`bottom\` mirrors the default, and \`left\` / \`right\` open the panel beside the element, centered on it — for an element in a vertical strip pinned to an edge of the screen, where a panel above would cover its neighbour. A side beside the element without room for a full 280px panel gives way to the opposite one, then to above or below. A disabled button takes the same choice as \`tooltipSide\`.

### Usage
~~~tsx
<Tooltip
  content="Archive"
  render={(triggerProps) => (
    <IconButton {...triggerProps} icon={<ArchiveRegularIcon />} aria-label="Archive" />
  )}
/>
~~~`,
      },
    },
  },
} satisfies Meta<typeof Tooltip>;

export const PreviewTooltipStory: ThisStory = {
  name: "Tooltip Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { content: "Archive the project" },
  render: (args) => (
    <Tooltip
      {...args}
      render={(triggerProps) => (
        <IconButton
          {...triggerProps}
          icon={<ArchiveRegularIcon />}
          activeIcon={<ArchiveDuotoneIcon />}
          aria-label="Archive"
        />
      )}
    />
  ),
};

export const TooltipVariantsStory: ThisStory = {
  name: "Tooltip Variants",
  render: () => (
    <Story>
      <Story.Section title="Short content">
        <Tooltip
          content="Archive the project"
          render={(triggerProps) => (
            <IconButton
              {...triggerProps}
              icon={<ArchiveRegularIcon />}
              activeIcon={<ArchiveDuotoneIcon />}
              aria-label="Archive"
            />
          )}
        />
      </Story.Section>
      <Story.Section title="Without content">
        <Tooltip
          content={null}
          render={(triggerProps) => (
            <IconButton
              {...triggerProps}
              icon={<ArchiveRegularIcon />}
              aria-label="Archive without tooltip"
            />
          )}
        />
      </Story.Section>
      <Story.Section title="Long content">
        <Tooltip
          content="Archiving moves the project and its deployments out of the dashboard; it can be restored from the archive at any time."
          render={(triggerProps) => (
            <IconButton
              {...triggerProps}
              icon={<ArchiveRegularIcon />}
              activeIcon={<ArchiveDuotoneIcon />}
              aria-label="Archive with details"
            />
          )}
        />
      </Story.Section>
      <Story.Section title="Side">
        <View className="flex-row justify-center gap-xs">
          <Tooltip
            side="left"
            content="Opens on the left"
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                icon={<ArchiveRegularIcon />}
                aria-label="Archive, left"
              />
            )}
          />
          <Tooltip
            side="top"
            content="Opens above"
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                icon={<ArchiveRegularIcon />}
                aria-label="Archive, top"
              />
            )}
          />
          <Tooltip
            side="bottom"
            content="Opens below"
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                icon={<ArchiveRegularIcon />}
                aria-label="Archive, bottom"
              />
            )}
          />
          <Tooltip
            side="right"
            content="Opens on the right"
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                icon={<ArchiveRegularIcon />}
                aria-label="Archive, right"
              />
            )}
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

/** At rest, so that it can be measured. */
async function findTooltip(): Promise<HTMLElement> {
  const tooltip = await screen.findByRole("tooltip", { hidden: true });
  finishAnimations();
  return tooltip;
}

async function expectInViewport(element: HTMLElement): Promise<void> {
  const rect = element.getBoundingClientRect();
  await expect(rect.top).toBeGreaterThanOrEqual(0);
  await expect(rect.left).toBeGreaterThanOrEqual(0);
  await expect(rect.right).toBeLessThanOrEqual(window.innerWidth);
}

async function expectBeside(
  panel: HTMLElement,
  trigger: HTMLElement,
): Promise<void> {
  const panelRect = panel.getBoundingClientRect();
  const triggerRect = trigger.getBoundingClientRect();
  await expect(
    panelRect.bottom <= triggerRect.top || panelRect.top >= triggerRect.bottom,
  ).toBe(true);
}

/**
 * A sentence-long reason on a small button: the panel reaches its
 * `max-w-[280px]` instead of wrapping after every word. Ends with the panel
 * open, so it is snapshotted.
 */
export const TooltipNarrowTriggerStory: ThisStory = {
  name: "Tooltip Narrow Trigger",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Disabled reason on a small button">
        <View className="h-[160px] flex-row items-end">
          <Button
            text="Deploy"
            size="sm"
            disabledReason="Deploying is paused: the project has no environment, no branch is connected, and no build has run yet."
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Deploy" });

    await userEvent.hover(button);
    const tooltip = await findTooltip();
    await expectBeside(tooltip, button);
    await expectInViewport(tooltip);
    const tooltipRect = tooltip.getBoundingClientRect();
    await expect(tooltipRect.left).toBeCloseTo(
      button.getBoundingClientRect().left,
      0,
    );
    await expect(tooltipRect.width).toBeCloseTo(280, 0);
  },
};

/** A trigger in each bottom corner of the viewport. */
function BottomCornerTooltips(): ReactNode {
  return (
    <View className="h-screen flex-row items-end justify-between p-md">
      <Tooltip
        content="Going back discards the changes made on this step; the previous step keeps what you entered there."
        render={(triggerProps) => (
          <Button {...triggerProps} size="sm" text="Back" />
        )}
      />
      <Tooltip
        content="Moving on saves this step; you can come back to it from the summary at the end of the form."
        render={(triggerProps) => (
          <Button {...triggerProps} size="sm" text="Next" />
        )}
      />
    </View>
  );
}

async function expectCornerTooltip(
  canvasElement: HTMLElement,
  name: string,
): Promise<HTMLElement> {
  const button = within(canvasElement).getByRole("button", { name });
  await userEvent.hover(button);
  const tooltip = await findTooltip();
  const tooltipRect = tooltip.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  // Opens above: there is no room under a trigger at the bottom.
  await expect(tooltipRect.bottom).toBeLessThanOrEqual(buttonRect.top);
  await expectInViewport(tooltip);
  await expect(tooltipRect.bottom).toBeLessThanOrEqual(window.innerHeight);
  await expect(tooltipRect.width).toBeCloseTo(280, 0);
  return button;
}

export const TooltipBottomLeftStory: ThisStory = {
  name: "Tooltip Bottom Left",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => <BottomCornerTooltips />,
  play: async ({ canvasElement }) => {
    const button = await expectCornerTooltip(canvasElement, "Back");
    await expect(
      screen.getByRole("tooltip", { hidden: true }).getBoundingClientRect()
        .left,
    ).toBeCloseTo(button.getBoundingClientRect().left, 0);
  },
};

export const TooltipBottomRightStory: ThisStory = {
  name: "Tooltip Bottom Right",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => <BottomCornerTooltips />,
  play: async ({ canvasElement }) => {
    const button = await expectCornerTooltip(canvasElement, "Next");
    await expect(
      screen.getByRole("tooltip", { hidden: true }).getBoundingClientRect()
        .right,
    ).toBeCloseTo(button.getBoundingClientRect().right, 0);
  },
};

/**
 * A trigger in the middle of a 375px phone: the panel fits neither from the
 * trigger's left edge nor up to its right edge, and slides back into the
 * viewport.
 */
export const TooltipPhoneCenterStory: ThisStory = {
  name: "Tooltip Phone Center",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
    viewport: {
      options: {
        phone: {
          name: "Phone (375px)",
          styles: { width: "375px", height: "667px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => (
    <View className="h-screen items-center justify-end p-md">
      <Tooltip
        content="Saving publishes the draft to everyone on the project; the previous version stays in the history."
        render={(triggerProps) => (
          <Button {...triggerProps} size="sm" text="Save" />
        )}
      />
    </View>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.clientWidth).toBe(375);
    const button = within(canvasElement).getByRole("button", { name: "Save" });
    await userEvent.hover(button);
    const tooltip = await findTooltip();
    const tooltipRect = tooltip.getBoundingClientRect();
    await expect(tooltipRect.bottom).toBeLessThanOrEqual(
      button.getBoundingClientRect().top,
    );
    await expect(tooltipRect.width).toBeCloseTo(280, 0);
    await expect(tooltipRect.left).toBeGreaterThanOrEqual(8);
    await expect(tooltipRect.right).toBeLessThanOrEqual(375 - 8);
  },
};

function CopyLinkButton(): ReactNode {
  const [copied, setCopied] = useState(false);
  return (
    <Tooltip
      content={
        copied
          ? "Copied: anyone with the link can open the draft until you turn sharing off in the project settings."
          : "Copy the link"
      }
      render={(triggerProps) => (
        <Button
          {...triggerProps}
          size="sm"
          text="Share"
          onPress={() => {
            setCopied(true);
          }}
        />
      )}
    />
  );
}

/**
 * A tooltip whose content grows while it is open, on a 375px phone: the short
 * panel fits up to the trigger's right edge, the long one would not, and
 * slides back into the viewport.
 */
export const TooltipContentChangeStory: ThisStory = {
  name: "Tooltip Content Change",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
    viewport: {
      options: {
        phone: {
          name: "Phone (375px)",
          styles: { width: "375px", height: "667px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => (
    <View className="h-screen items-center justify-end p-md">
      <CopyLinkButton />
    </View>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.clientWidth).toBe(375);
    const button = within(canvasElement).getByRole("button", { name: "Share" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    const tooltip = await findTooltip();
    await expect(tooltip).toHaveTextContent("Copy the link");
    await expect(tooltip.getBoundingClientRect().right).toBeCloseTo(
      button.getBoundingClientRect().right,
      0,
    );

    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(tooltip).toHaveTextContent(/^Copied/));
    await waitFor(async () => {
      const tooltipRect = tooltip.getBoundingClientRect();
      await expect(tooltipRect.width).toBeCloseTo(280, 0);
      await expect(tooltipRect.left).toBeGreaterThanOrEqual(8);
      await expect(tooltipRect.right).toBeLessThanOrEqual(375 - 8);
    });
  },
};

/**
 * Hover (onto the panel too), keyboard focus and Escape, in one mode so the
 * names are unique. Ends with the panel open, so it is snapshotted.
 */
export const TooltipInteractionStory: ThisStory = {
  name: "Tooltip Interaction",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Hover and keyboard focus">
        <View className="flex-row justify-between">
          <Tooltip
            content="Archive the project"
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                icon={<ArchiveRegularIcon />}
                aria-label="Archive"
              />
            )}
          />
          <Tooltip
            content="Archiving moves the project and its deployments out of the dashboard; it can be restored from the archive at any time."
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                icon={<ArchiveRegularIcon />}
                aria-label="Archive with details"
              />
            )}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Archive" });
    const detailsButton = canvas.getByRole("button", {
      name: "Archive with details",
    });
    const queryTooltip = (): HTMLElement | null =>
      screen.queryByRole("tooltip", { hidden: true });

    await expect(button).toHaveAccessibleDescription("Archive the project");
    await expect(queryTooltip()).not.toBeInTheDocument();

    await userEvent.hover(button);
    const tooltip = await findTooltip();
    await expect(tooltip).toHaveTextContent("Archive the project");
    await expectBeside(tooltip, button);
    await expectInViewport(tooltip);
    // Overflows its 44px trigger on the right rather than wrapping.
    await expect(tooltip.getBoundingClientRect().left).toBeCloseTo(
      button.getBoundingClientRect().left,
      0,
    );
    await expect(tooltip.getBoundingClientRect().width).toBeGreaterThan(
      button.getBoundingClientRect().width * 2,
    );

    // The pointer can move onto the panel without closing it.
    await userEvent.hover(tooltip);
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
    await expect(queryTooltip()).toBeInTheDocument();

    await userEvent.unhover(tooltip);
    await waitFor(() => expect(queryTooltip()).not.toBeInTheDocument());

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(await findTooltip()).toHaveTextContent("Archive the project");

    await userEvent.tab();
    await expect(detailsButton).toHaveFocus();
    await waitFor(() =>
      expect(queryTooltip()).toHaveTextContent(/^Archiving moves/),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryTooltip()).not.toBeInTheDocument());

    // At the right edge, the panel lines up with the trigger's right edge.
    await userEvent.hover(detailsButton);
    const detailsTooltip = await findTooltip();
    await expectBeside(detailsTooltip, detailsButton);
    await expectInViewport(detailsTooltip);
    const detailsTooltipRect = detailsTooltip.getBoundingClientRect();
    const detailsButtonRect = detailsButton.getBoundingClientRect();
    await expect(detailsTooltipRect.right).toBeCloseTo(
      detailsButtonRect.right,
      0,
    );
    // Wider than its 44px trigger: long content fills the panel's
    // `max-w-[280px]` rather than wrapping after every word.
    await expect(detailsTooltipRect.width).toBeCloseTo(280, 0);
  },
};

async function closeTooltip(trigger: HTMLElement): Promise<void> {
  await userEvent.unhover(trigger);
  await waitFor(() =>
    expect(
      screen.queryByRole("tooltip", { hidden: true }),
    ).not.toBeInTheDocument(),
  );
}

function verticalCenter(element: Element): number {
  const { top, bottom } = element.getBoundingClientRect();
  return (top + bottom) / 2;
}

// Separated from the trigger by the panel's own margin (`mr-xxs` / `ml-xxs`).
async function expectOnTheLeft(
  panel: HTMLElement,
  trigger: HTMLElement,
): Promise<void> {
  const gap = Number.parseFloat(getComputedStyle(panel).marginRight);
  await expect(gap).toBeGreaterThan(0);
  await expect(panel.getBoundingClientRect().right).toBeCloseTo(
    trigger.getBoundingClientRect().left - gap,
    0,
  );
}

async function expectOnTheRight(
  panel: HTMLElement,
  trigger: HTMLElement,
): Promise<void> {
  const gap = Number.parseFloat(getComputedStyle(panel).marginLeft);
  await expect(gap).toBeGreaterThan(0);
  await expect(panel.getBoundingClientRect().left).toBeCloseTo(
    trigger.getBoundingClientRect().right + gap,
    0,
  );
}

/**
 * A strip of toggles pinned to the right edge of the screen: each panel opens
 * on the left, beside its trigger, rather than over the neighbouring one. The
 * last toggle sits at the bottom of the viewport with a long disabled reason,
 * so its panel slides up to stay inside. Ends with that panel open, so it is
 * snapshotted.
 */
export const TooltipSideLeftStory: ThisStory = {
  name: "Tooltip Side Left",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="h-screen flex-row justify-end">
      <View className="justify-between border-l border-muted p-xs">
        <View className="gap-xs">
          <Tooltip
            side="left"
            content="Preview the running app"
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                size="sm"
                variant="soft"
                icon={<BrowserRegularIcon />}
                aria-label="Browser"
              />
            )}
          />
          <Tooltip
            side="left"
            content="A shell in the project's folder"
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                size="sm"
                variant="soft"
                icon={<TerminalWindowRegularIcon />}
                aria-label="Terminal"
              />
            )}
          />
          <Tooltip
            side="left"
            content="The changes not yet committed"
            render={(triggerProps) => (
              <IconButton
                {...triggerProps}
                size="sm"
                variant="soft"
                icon={<GitDiffRegularIcon />}
                aria-label="Diffs"
              />
            )}
          />
        </View>
        <IconButton
          size="sm"
          variant="soft"
          tooltipSide="left"
          icon={<GitPullRequestRegularIcon />}
          aria-label="Pull request"
          disabledReason="No pull request yet: push the branch and open one, and its checks and reviews will show here."
        />
      </View>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const terminal = canvas.getByRole("button", { name: "Terminal" });
    await userEvent.hover(terminal);
    const tooltip = await findTooltip();
    await expectOnTheLeft(tooltip, terminal);
    await expect(verticalCenter(tooltip)).toBeCloseTo(
      verticalCenter(terminal),
      0,
    );
    await expectInViewport(tooltip);
    await closeTooltip(terminal);

    const pullRequest = canvas.getByRole("button", { name: "Pull request" });
    await userEvent.hover(pullRequest);
    const reason = await findTooltip();
    await expect(reason).toHaveTextContent(/^No pull request yet/);
    await expectOnTheLeft(reason, pullRequest);
    const reasonRect = reason.getBoundingClientRect();
    await expect(reasonRect.width).toBeCloseTo(280, 0);
    // Centered, it would run past the bottom of the viewport.
    await expect(verticalCenter(reason)).toBeLessThan(
      verticalCenter(pullRequest),
    );
    await expect(Math.round(reasonRect.bottom)).toBeLessThanOrEqual(
      window.innerHeight - 8,
    );
    await expectInViewport(reason);
  },
};

/** A rail pinned to the left edge: each panel opens on the right. */
export const TooltipSideRightStory: ThisStory = {
  name: "Tooltip Side Right",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="h-screen flex-row">
      <View className="gap-xs border-r border-muted p-xs">
        <Tooltip
          side="right"
          content="Show only the projects you own"
          render={(triggerProps) => (
            <IconButton
              {...triggerProps}
              size="sm"
              variant="soft"
              icon={<FunnelRegularIcon />}
              aria-label="Filter"
            />
          )}
        />
        <Tooltip
          side="right"
          content="Most recently deployed first"
          render={(triggerProps) => (
            <IconButton
              {...triggerProps}
              size="sm"
              variant="soft"
              icon={<SortAscendingRegularIcon />}
              aria-label="Sort"
            />
          )}
        />
      </View>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const sort = within(canvasElement).getByRole("button", { name: "Sort" });
    await userEvent.hover(sort);
    const tooltip = await findTooltip();
    await expectOnTheRight(tooltip, sort);
    await expect(verticalCenter(tooltip)).toBeCloseTo(verticalCenter(sort), 0);
    await expectInViewport(tooltip);
  },
};

/**
 * Asked sides without room: `right` at the right edge opens on the left (a
 * disabled `Button`'s `tooltipSide`), and `bottom` at the bottom of the
 * viewport opens above — while in the middle it opens below, where the
 * default would open above.
 */
export const TooltipSideFallbackStory: ThisStory = {
  name: "Tooltip Side Fallback",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="h-screen justify-between p-xs">
      <View className="flex-row justify-end">
        <Button
          size="sm"
          text="Save"
          tooltipSide="right"
          disabledReason="Nothing to save: no field has changed since the last save."
        />
      </View>
      <View className="items-start">
        <Tooltip
          side="bottom"
          content="Show only the projects you own"
          render={(triggerProps) => (
            <IconButton
              {...triggerProps}
              icon={<FunnelRegularIcon />}
              aria-label="Filter"
            />
          )}
        />
      </View>
      <View className="items-start">
        <Tooltip
          side="bottom"
          content="Most recently deployed first"
          render={(triggerProps) => (
            <IconButton
              {...triggerProps}
              icon={<SortAscendingRegularIcon />}
              aria-label="Sort"
            />
          )}
        />
      </View>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const save = canvas.getByRole("button", { name: "Save" });
    await userEvent.hover(save);
    const reason = await findTooltip();
    await expectOnTheLeft(reason, save);
    await expectInViewport(reason);
    await closeTooltip(save);

    const filter = canvas.getByRole("button", { name: "Filter" });
    await userEvent.hover(filter);
    const below = await findTooltip();
    await expect(below.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      filter.getBoundingClientRect().bottom,
    );
    await closeTooltip(filter);

    const sort = canvas.getByRole("button", { name: "Sort" });
    await userEvent.hover(sort);
    const above = await findTooltip();
    await expect(above.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      sort.getBoundingClientRect().top,
    );
    await expectInViewport(above);
  },
};

/**
 * `left` on a trigger in the middle of a 375px phone: neither side has room
 * for a full panel, so it opens above.
 */
export const TooltipSidePhoneStory: ThisStory = {
  name: "Tooltip Side Phone",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
    viewport: {
      options: {
        phone: {
          name: "Phone (375px)",
          styles: { width: "375px", height: "667px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => (
    <View className="h-screen items-center justify-end p-md">
      <Tooltip
        side="left"
        content="Archiving moves the project out of the dashboard; it can be restored at any time."
        render={(triggerProps) => (
          <IconButton
            {...triggerProps}
            icon={<ArchiveRegularIcon />}
            aria-label="Archive"
          />
        )}
      />
    </View>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.clientWidth).toBe(375);
    const button = within(canvasElement).getByRole("button", {
      name: "Archive",
    });
    await userEvent.hover(button);
    const tooltip = await findTooltip();
    await expect(tooltip.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      button.getBoundingClientRect().top,
    );
    await expectInViewport(tooltip);
  },
};
