import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentRef, type ReactNode, useRef, useState } from "react";
import { ReducedMotionContext } from "../../core/ReducedMotionContext";
import { Button } from "../actions/Button";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { finishAnimations } from "../story-components/finishAnimations";
import { Box } from "./Box";
import { Popover, type PopoverCloseReason, type PopoverProps } from "./Popover";

type ThisStory = StoryObj<typeof Popover>;

interface PopoverDemoProps extends Pick<
  PopoverProps,
  "accent" | "align" | "aria-label" | "placement" | "side" | "width"
> {
  triggerLabel: string;
  /** Anchored under the trigger; the overlay presentation without it. */
  anchored?: boolean;
  defaultOpen?: boolean;
  onClose?: (reason: PopoverCloseReason) => void;
  children: ReactNode;
}

// The trigger toggles the popover, which closes itself on Escape or a press
// outside it: a press on the anchor is left to the trigger.
function PopoverDemo({
  triggerLabel,
  anchored = true,
  defaultOpen = false,
  onClose,
  children,
  ...popoverProps
}: PopoverDemoProps): ReactNode {
  const anchorRef = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <View ref={anchorRef} className="self-start">
        <Button
          text={triggerLabel}
          onPress={() => {
            setOpen(!open);
          }}
        />
      </View>
      <Popover
        {...popoverProps}
        open={open}
        anchorRef={anchored ? anchorRef : undefined}
        onClose={(reason) => {
          setOpen(false);
          onClose?.(reason);
        }}
      >
        <Box className="surface-popover">{children}</Box>
      </Popover>
    </>
  );
}

// Room around an anchor for the popover it opens, which the portal lays over
// the page without taking layout space.
interface PopoverStageProps {
  children: ReactNode;
}

function PopoverStage({ children }: PopoverStageProps): ReactNode {
  return <View className="h-[160px] w-[280px] flex-center">{children}</View>;
}

export default {
  title: "alouette/Containers/Popover",
  component: Popover,
  parameters: {
    componentSubtitle:
      "Content above everything, outside the clipping of any ancestor: anchored to an element on web, an overlay on native.",
  },
  argTypes: {
    side: {
      control: "inline-radio",
      options: ["bottom", "top", "left", "right"],
    },
    align: { control: "inline-radio", options: ["start", "center", "end"] },
    width: {
      control: "inline-radio",
      options: ["anchor", "content", "atLeastAnchor"],
    },
  },
} satisfies Meta<typeof Popover>;

export const PopoverPreviewStory: ThisStory = {
  name: "Popover Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { side: "bottom", align: "start", width: "content" },
  render: (args) => (
    <PopoverDemo
      side={args.side}
      align={args.align}
      width={args.width}
      triggerLabel="Open popover"
    >
      <Text>Content above the page.</Text>
    </PopoverDemo>
  ),
};

export const PopoverVariantsStory: ThisStory = {
  name: "Popover Variants",
  render: () => (
    <Story>
      <Story.Section title="Sides">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="bottom">
            <PopoverStage>
              <PopoverDemo defaultOpen width="content" triggerLabel="Bottom">
                <Text>Below the anchor</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
          <StoryGrid.Col title="top">
            <PopoverStage>
              <PopoverDemo
                defaultOpen
                side="top"
                width="content"
                triggerLabel="Top"
              >
                <Text>Above the anchor</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
          <StoryGrid.Col title="left">
            <PopoverStage>
              <PopoverDemo
                defaultOpen
                side="left"
                width="content"
                triggerLabel="Left"
              >
                <Text>Beside</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
          <StoryGrid.Col title="right">
            <PopoverStage>
              <PopoverDemo
                defaultOpen
                side="right"
                width="content"
                triggerLabel="Right"
              >
                <Text>Beside</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Alignment">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="start">
            <PopoverStage>
              <PopoverDemo
                defaultOpen
                width="content"
                triggerLabel="Aligned to the start"
              >
                <Text>Start</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
          <StoryGrid.Col title="center">
            <PopoverStage>
              <PopoverDemo
                defaultOpen
                align="center"
                width="content"
                triggerLabel="Aligned to the center"
              >
                <Text>Center</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
          <StoryGrid.Col title="end">
            <PopoverStage>
              <PopoverDemo
                defaultOpen
                align="end"
                width="content"
                triggerLabel="Aligned to the end"
              >
                <Text>End</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Widths">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="anchor">
            <PopoverStage>
              <PopoverDemo defaultOpen triggerLabel="As wide as the anchor">
                <Text>Anchor</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
          <StoryGrid.Col title="content">
            <PopoverStage>
              <PopoverDemo defaultOpen width="content" triggerLabel="Content">
                <Text>Sized to its own content</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
          <StoryGrid.Col title="atLeastAnchor">
            <PopoverStage>
              <PopoverDemo
                defaultOpen
                width="atLeastAnchor"
                triggerLabel="At least the anchor"
              >
                <Text>Short</Text>
              </PopoverDemo>
            </PopoverStage>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Long content, capped by the panel">
        <PopoverStage>
          <PopoverDemo defaultOpen width="content" triggerLabel="Long">
            <Paragraph className="max-w-[240px]">
              A content-sized panel takes its max-content width, so a long line
              is capped by a max-w on the panel itself and wraps.
            </Paragraph>
          </PopoverDemo>
        </PopoverStage>
      </Story.Section>

      <Story.Section title="Accent">
        <PopoverStage>
          <PopoverDemo
            defaultOpen
            accent="brand"
            width="content"
            triggerLabel="Brand"
          >
            <Text className="text-accent">Themed through the portal</Text>
          </PopoverDemo>
        </PopoverStage>
      </Story.Section>
    </Story>
  ),
};

// The overlay covers the viewport: one story per placement.
export const PopoverOverlayCenterStory: ThisStory = {
  name: "Popover Overlay Center",
  render: () => (
    <Story>
      <Story.Section title="Without an anchor: centered overlay">
        <PopoverDemo
          defaultOpen
          anchored={false}
          aria-label="Overlay"
          triggerLabel="Overlay"
        >
          <Text>Presented over the page, as on native.</Text>
        </PopoverDemo>
      </Story.Section>
    </Story>
  ),
};

export const PopoverOverlayTopStory: ThisStory = {
  name: "Popover Overlay Top",
  render: () => (
    <Story>
      <Story.Section title="Without an anchor: pinned to the top">
        <PopoverDemo
          defaultOpen
          anchored={false}
          placement="top"
          aria-label="Overlay"
          triggerLabel="Overlay"
        >
          <Text>Its first row stays put while it resizes.</Text>
        </PopoverDemo>
      </Story.Section>
    </Story>
  ),
};

const closeReasons = fn();

async function expectClosed(name: string): Promise<void> {
  await waitFor(async () => {
    await expect(screen.queryByRole("dialog", { name })).toBeNull();
  });
}

export const PopoverTests: ThisStory = {
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Anchored">
        <PopoverDemo
          aria-label="Filters"
          triggerLabel="Open filters"
          onClose={closeReasons}
        >
          <Button text="Inside" />
        </PopoverDemo>
        <Text>Outside</Text>
      </Story.Section>
      <Story.Section title="Overlay">
        <PopoverDemo
          anchored={false}
          aria-label="Sheet"
          triggerLabel="Open sheet"
          onClose={closeReasons}
        >
          <Text>Sheet content</Text>
        </PopoverDemo>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    closeReasons.mockClear();
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Open filters" });

    await step("opens under its anchor, as a named dialog", async () => {
      await userEvent.click(trigger);
      // A name is only announced on an element with a role.
      const popover = await screen.findByRole("dialog", { name: "Filters" });
      // The anchor wraps the trigger without adding to its box.
      const anchor = trigger.getBoundingClientRect();
      const panel = popover.getBoundingClientRect();
      await expect(panel.top).toBeCloseTo(anchor.bottom, 0);
      await expect(panel.left).toBeCloseTo(anchor.left, 0);
      await expect(panel.width).toBeCloseTo(anchor.width, 0);
    });

    await step("a press inside keeps it open", async () => {
      await userEvent.click(screen.getByRole("button", { name: "Inside" }));
      await expect(
        screen.getByRole("dialog", { name: "Filters" }),
      ).toBeInTheDocument();
      await expect(closeReasons).not.toHaveBeenCalled();
    });

    await step("Escape closes it", async () => {
      await userEvent.keyboard("{Escape}");
      await expectClosed("Filters");
      await expect(closeReasons).toHaveBeenLastCalledWith("escape");
    });

    await step("a press outside closes it", async () => {
      await userEvent.click(trigger);
      await screen.findByRole("dialog", { name: "Filters" });
      await userEvent.click(canvas.getByText("Outside"));
      await expectClosed("Filters");
      await expect(closeReasons).toHaveBeenLastCalledWith("outsidePress");
    });

    await step("without an anchor, an overlay", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Open sheet" }));
      const sheet = await screen.findByRole("dialog", { name: "Sheet" });
      finishAnimations();
      await expect(within(sheet).getByText("Sheet content")).toBeVisible();
      await userEvent.keyboard("{Escape}");
      await expectClosed("Sheet");
    });
  },
};

function playingAnimationsOf(element: Element): string[] {
  return element
    .getAnimations({ subtree: true })
    .filter((animation) => animation instanceof CSSAnimation)
    .map((animation) => animation.animationName);
}

const scrollToEnd = (element: HTMLElement | null): void => {
  if (element) element.scrollTop = element.scrollHeight;
};

export const PopoverMotionStory: ThisStory = {
  name: "Popover Motion",
  parameters: { reviewtools: { modes: ["light", "dark"] }, layout: "padded" },
  render: () => (
    <PopoverDemo aria-label="Filters" width="content" triggerLabel="Filters">
      <div ref={scrollToEnd} className="h-[80px] overflow-y-auto">
        <View className="h-[200px] justify-end">
          <Text>Last filter</Text>
        </View>
      </div>
    </PopoverDemo>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filters" });
    const queryPopover = (): HTMLElement | null =>
      screen.queryByRole("dialog", { name: "Filters", hidden: true });

    await step("enters", async () => {
      await userEvent.click(trigger);
      const popover = await screen.findByRole("dialog", { name: "Filters" });
      await expect(playingAnimationsOf(popover)).toEqual(["panel-in"]);
    });

    await step("leaves as an inert picture of what it showed", async () => {
      await userEvent.click(trigger);
      await expect(queryPopover()).toBeNull();
      const leaving = screen.getByText("Last filter");
      const ghost = leaving.closest<HTMLElement>("body > *");
      if (!ghost) throw new Error("expected a leaving panel");
      await expect(ghost.inert).toBe(true);
      await expect(playingAnimationsOf(ghost)).toEqual(["panel-out"]);
      await expect(ghost.querySelector(".overflow-y-auto")?.scrollTop).toBe(
        120,
      );
    });

    await step("opens again while it leaves", async () => {
      await userEvent.click(trigger);
      const popover = await screen.findByRole("dialog", { name: "Filters" });
      await waitFor(async () => {
        await expect(screen.getAllByText("Last filter")).toHaveLength(1);
      });
      await expect(popover).toBeVisible();
    });

    await step("is gone once it has left", async () => {
      await userEvent.click(trigger);
      await waitFor(async () => {
        await expect(screen.queryByText("Last filter")).toBeNull();
      });
    });
  },
};

export const PopoverReducedMotionStory: ThisStory = {
  name: "Popover Reduced Motion",
  parameters: { reviewtools: { modes: ["light", "dark"] }, layout: "padded" },
  render: () => (
    <ReducedMotionContext value>
      <PopoverDemo aria-label="Filters" width="content" triggerLabel="Filters">
        <Text>Last filter</Text>
      </PopoverDemo>
    </ReducedMotionContext>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", {
      name: "Filters",
    });

    await userEvent.click(trigger);
    const popover = await screen.findByRole("dialog", { name: "Filters" });
    await expect(playingAnimationsOf(popover)).toEqual([]);

    await userEvent.click(trigger);
    await expect(screen.queryByText("Last filter")).toBeNull();
  },
};
