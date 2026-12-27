import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckRegularIcon } from "alouette-icons/phosphor-icons/Check";
import { CreditCardRegularIcon } from "alouette-icons/phosphor-icons/CreditCard";
import { KeyRegularIcon } from "alouette-icons/phosphor-icons/Key";
import { PackageRegularIcon } from "alouette-icons/phosphor-icons/Package";
import { TruckRegularIcon } from "alouette-icons/phosphor-icons/Truck";
import { WarningRegularIcon } from "alouette-icons/phosphor-icons/Warning";
import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { CodeBlock } from "./CodeBlock";
import { Timeline } from "./Timeline";
import { TimelineItem } from "./TimelineItem";

type ThisStory = StoryObj<typeof Timeline>;

export default {
  title: "alouette/Data/Timeline",
  component: Timeline,
  parameters: {
    componentSubtitle:
      "Vertical sequence of dated events: an activity feed, an order history, an audit log",
  },
  argTypes: {
    accent: {
      description: "The accent of the markers that set none",
      control: "select",
      options: neutralAndAccents,
    },
    "aria-label": { control: "text" },
    children: { control: false },
  },
} satisfies Meta<typeof Timeline>;

export const TimelinePreviewStory: ThisStory = {
  name: "Timeline Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Order history" },
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem title="Order placed" time="12 August, 09:14" />
      <TimelineItem title="Payment received" time="12 August, 09:15" />
      <TimelineItem title="Shipped" time="13 August, 16:40" />
    </Timeline>
  ),
};

function OrderTimeline({ accent }: { accent?: AccentOrNeutral }): ReactNode {
  return (
    <Timeline
      aria-label={accent ? `Order history, ${accent}` : "Order history"}
      accent={accent}
    >
      <TimelineItem
        icon={<CreditCardRegularIcon />}
        title="Payment received"
        time="12 August, 09:15"
      />
      <TimelineItem
        icon={<TruckRegularIcon />}
        title="Shipped"
        time="13 August, 16:40"
      />
      <TimelineItem title="Out for delivery" time="14 August, 08:02" />
    </Timeline>
  );
}

function MixedTimeline({ label }: { label: string }): ReactNode {
  return (
    <Timeline aria-label={label}>
      <TimelineItem
        title="Repository created"
        time="3 March 2026"
        dateTime="2026-03-03"
      />
      <TimelineItem
        accent="info"
        icon={<KeyRegularIcon />}
        title="Deploy key added to the alouette organization, with write access to every repository"
        time="4 March 2026"
        dateTime="2026-03-04"
      />
      <TimelineItem
        marker={<Avatar size="sm" name="Ada Lovelace" />}
        title="Ada Lovelace joined"
        time="9 March 2026"
      >
        <Paragraph className="text-sm">
          Invited by Grace Hopper as a maintainer, with access to the packages
          and to their releases.
        </Paragraph>
      </TimelineItem>
      <TimelineItem
        accent="info"
        marker={<Avatar name="Grace Hopper" />}
        title="Grace Hopper archived the repository"
      />
    </Timeline>
  );
}

export const TimelineVariantsStory: ThisStory = {
  name: "Timeline Variants",
  render: () => (
    <Story>
      <Story.Section title="Dots">
        <Timeline aria-label="Dots">
          <TimelineItem title="Order placed" time="12 August, 09:14" />
          <TimelineItem title="Payment received" time="12 August, 09:15" />
          <TimelineItem title="Shipped" time="13 August, 16:40" />
        </Timeline>
      </Story.Section>

      <Story.Section title="Titles only">
        <Timeline aria-label="Titles only">
          <TimelineItem title="Order placed" />
          <TimelineItem title="Payment received" />
          <TimelineItem title="Shipped" />
        </Timeline>
      </Story.Section>

      <Story.Section title="Icons, an accent per item">
        <Timeline aria-label="Icons" accent="neutral">
          <TimelineItem
            icon={<PackageRegularIcon />}
            title="Order prepared"
            time="12 August, 11:30"
          />
          <TimelineItem
            accent="info"
            icon={<TruckRegularIcon />}
            title="Shipped"
            time="13 August, 16:40"
          />
          <TimelineItem
            accent="warning"
            icon={<WarningRegularIcon />}
            title="Delivery postponed"
            time="14 August, 10:05"
          />
          <TimelineItem
            accent="success"
            icon={<CheckRegularIcon />}
            title="Delivered"
            time="15 August, 09:20"
          />
        </Timeline>
      </Story.Section>

      <Story.Section title="Avatars as markers">
        <Timeline aria-label="Avatars">
          <TimelineItem
            marker={<Avatar name="Ada Lovelace" />}
            title={
              <>
                Ada Lovelace{" "}
                <Text className="font-body">opened the pull request</Text>
              </>
            }
            time="2 hours ago"
          />
          <TimelineItem
            marker={<Avatar size="sm" name="Grace Hopper" />}
            accent="info"
            title={
              <>
                Grace Hopper{" "}
                <Text className="font-body">requested changes</Text>
              </>
            }
            time="1 hour ago"
          />
          <TimelineItem
            marker={<Avatar shape="square" name="Octo Org" accent="success" />}
            title={
              <>
                octo-org <Text className="font-body">merged it</Text>
              </>
            }
            time="5 minutes ago"
          />
        </Timeline>
      </Story.Section>

      <Story.Section withSurface title="Mixed markers in a card">
        <MixedTimeline label="Mixed markers" />
      </Story.Section>

      <Story.Section withSurface title="Rich content">
        <Timeline aria-label="Rich content">
          <TimelineItem
            icon={<CheckRegularIcon />}
            accent="success"
            title="Release published"
            time="Today, 14:02"
          >
            <View className="flex-row flex-wrap gap-xs">
              <Badge size="sm">alouette</Badge>
              <Badge size="sm" accent="neutral">
                alouette-icons
              </Badge>
            </View>
          </TimelineItem>
          <TimelineItem
            icon={<WarningRegularIcon />}
            accent="danger"
            title="Build failed"
            time="Today, 13:47"
          >
            <CodeBlock variant="flat" size="sm">
              {
                'src/Timeline.tsx(12,3): error TS2322: Type "string" is not assignable to type "number".\nsrc/index.ts(4,1): error TS2305: Module has no exported member "Timeline".'
              }
            </CodeBlock>
          </TimelineItem>
          <TimelineItem title="Review comment" time="Today, 11:20">
            <Box className="surface-flat surface-sm">
              <Paragraph className="text-sm">
                The line has to reach the next marker, however tall the content
                between the two of them is.
              </Paragraph>
            </Box>
          </TimelineItem>
        </Timeline>
      </Story.Section>

      <Story.Section withSurface title="Single item">
        <Timeline aria-label="Single item">
          <TimelineItem title="Account created" time="3 March 2026" />
        </Timeline>
      </Story.Section>

      <Story.Section title="Narrow">
        <Box className="surface w-[320px]">
          <MixedTimeline label="Narrow" />
        </Box>
      </Story.Section>

      <Story.Section title="Accents">
        {neutralAndAccents.map((accent) => (
          <Story.SubSection key={accent} title={accent}>
            <OrderTimeline accent={accent} />
          </Story.SubSection>
        ))}
      </Story.Section>

      <Story.Section
        withSurface
        accent="info"
        title="Accent inherited from the card"
      >
        <OrderTimeline />
      </Story.Section>
    </Story>
  ),
};

interface RailGeometry {
  marker: DOMRect;
  /** The painted segments of the line, from top to bottom. */
  lines: DOMRect[];
  titleFirstLine: DOMRect;
}

function measureRail(item: HTMLElement): RailGeometry {
  const rail = item.firstElementChild;
  const head = rail?.firstElementChild;
  // The accent scope around the marker is `display: contents`.
  const marker = head?.children[1]?.firstElementChild;
  const title = item.lastElementChild?.firstElementChild;
  if (!rail || !head || !marker || !title) {
    throw new Error("Timeline item not rendered as a rail and its content");
  }
  const lines = [head.children[0], head.children[2], rail.children[1]]
    .filter((line) => line !== undefined)
    .filter(
      (line) => getComputedStyle(line).backgroundColor !== "rgba(0, 0, 0, 0)",
    )
    .map((line) => line.getBoundingClientRect());
  const range = document.createRange();
  range.selectNodeContents(title);
  const titleFirstLine = range.getClientRects()[0];
  if (!titleFirstLine) throw new Error("Timeline item without a title");
  return {
    marker: marker.getBoundingClientRect(),
    lines,
    titleFirstLine,
  };
}

async function expectSame(actual: number, expected: number): Promise<void> {
  await expect(Math.abs(actual - expected)).toBeLessThan(0.1);
}

async function expectMarkersOnFirstLine(list: HTMLElement): Promise<void> {
  for (const item of within(list).getAllByRole("listitem")) {
    const { marker, titleFirstLine } = measureRail(item);
    // Text rects follow the font's ascent and descent, a pixel off the line box.
    await expect(
      Math.abs(
        marker.top +
          marker.height / 2 -
          (titleFirstLine.top + titleFirstLine.height / 2),
      ),
    ).toBeLessThan(1.5);
  }
}

async function expectContinuousRail(list: HTMLElement): Promise<void> {
  const rails = within(list).getAllByRole("listitem").map(measureRail);

  for (const [index, { marker, lines }] of rails.entries()) {
    for (const line of lines) {
      await expectSame(
        line.left + line.width / 2,
        marker.left + marker.width / 2,
      );
    }

    const next = rails[index + 1];
    if (!next) {
      // Nothing hangs below the last marker.
      for (const line of lines) {
        await expect(line.bottom).toBeLessThanOrEqual(marker.top + 0.1);
      }
      continue;
    }

    // From this marker's bottom to the next one's top, without a gap.
    let reached = marker.bottom;
    for (const line of [...lines, ...next.lines]) {
      if (line.top < marker.bottom - 0.1) continue;
      if (line.top > next.marker.top - 0.1) continue;
      await expectSame(line.top, reached);
      reached = line.bottom;
    }
    await expectSame(reached, next.marker.top);
    await expectSame(
      marker.left + marker.width / 2,
      next.marker.left + next.marker.width / 2,
    );
  }
}

export const TimelineTestsStory: ThisStory = {
  name: "Timeline Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Comfortable">
        <MixedTimeline label="Comfortable" />
      </Story.Section>
      <Story.Section title="Compact and narrow">
        <DensityScope density="compact">
          <View className="w-[260px]">
            <MixedTimeline label="Compact" />
          </View>
        </DensityScope>
      </Story.Section>
      <Story.Section title="Conditional item">
        <Timeline aria-label="Conditional">
          <TimelineItem title="Only event" />
          {false}
        </Timeline>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const comfortable = canvas.getByRole("list", { name: "Comfortable" });
    const compact = canvas.getByRole("list", { name: "Compact" });
    const conditional = canvas.getByRole("list", { name: "Conditional" });

    await expect(within(comfortable).getAllByRole("listitem")).toHaveLength(4);
    await expect(
      within(comfortable).getByRole("img", { name: "Ada Lovelace" }),
    ).toBeVisible();

    const time = within(comfortable).getByText("3 March 2026");
    await expect(time.tagName).toBe("TIME");
    await expect(time).toHaveAttribute("datetime", "2026-03-03");
    // Without a machine-readable date there is no <time> to announce.
    await expect(
      within(comfortable).getByText("9 March 2026").tagName,
    ).not.toBe("TIME");

    for (const list of [comfortable, compact]) {
      await expectMarkersOnFirstLine(list);
      await expectContinuousRail(list);
    }

    // The title scales with the root font, the markers do not.
    const root = document.documentElement;
    try {
      root.style.fontSize = "14px";
      await expectMarkersOnFirstLine(comfortable);
      root.style.fontSize = "20px";
      await expectMarkersOnFirstLine(comfortable);
      await expectContinuousRail(comfortable);
    } finally {
      root.style.fontSize = "";
    }

    const [onlyItem, ...others] = within(conditional).getAllByRole("listitem");
    if (!onlyItem) throw new Error("expected the only event");
    await expect(others).toHaveLength(0);
    await expect(measureRail(onlyItem).lines).toHaveLength(0);
  },
};
