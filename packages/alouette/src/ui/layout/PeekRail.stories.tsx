import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BinocularsRegularIcon } from "alouette-icons/phosphor-icons/Binoculars";
import { ChartBarRegularIcon } from "alouette-icons/phosphor-icons/ChartBar";
import { MapPinRegularIcon } from "alouette-icons/phosphor-icons/MapPin";
import { SquaresFourRegularIcon } from "alouette-icons/phosphor-icons/SquaresFour";
import { UsersRegularIcon } from "alouette-icons/phosphor-icons/Users";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { Select } from "../inputs/Select";
import { SidebarNav } from "../navigation/SidebarNav";
import { SidebarNavItem } from "../navigation/SidebarNavItem";
import { SidebarNavSection } from "../navigation/SidebarNavSection";
import { ScrollView } from "../primitives/ScrollView";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { PeekRail, type PeekRailProps } from "./PeekRail";

type ThisStory = StoryObj<typeof PeekRail>;

export default {
  title: "alouette/Layout/PeekRail",
  component: PeekRail,
  parameters: {
    componentSubtitle:
      "The first column of a row, folded to a thin strip when the row runs out of width, from which it peeks back over the content.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<View className="flex-1 flex-row">
  <PeekRail collapsed={width < 900} aria-label="Sites" className="w-[260px]">
    <SidebarNav aria-label="Sites" value={pathname}>…</SidebarNav>
  </PeekRail>
  <View className="min-w-0 flex-1">{screen}</View>
</View>
~~~

- The app decides \`collapsed\`: from the row's own width, measured, or from a shortcut
- Collapsed, hovering the strip shows the content; its button pins it open for the keyboard and touch, until pressed again or Escape
- The content stays mounted, so its state and its scroll position survive`,
      },
    },
  },
} satisfies Meta<typeof PeekRail>;

interface DemoRowProps {
  children: ReactNode;
}

function DemoRow({ children }: DemoRowProps): ReactNode {
  return (
    <View className="h-[420px] flex-row bg-screen">
      {children}
      <View className="min-w-0 flex-1 gap-sm p-m">
        <Text className="font-heading-bold text-xl">Camargue wetlands</Text>
        <Paragraph>
          Flamingos gather on the salt lagoons from April. Count them from the
          dyke at first light, before the wind rises, and note the ringed birds.
        </Paragraph>
        <Paragraph className="text-muted">
          The hide by the north gate stays open all winter for the cranes coming
          back to roost at dusk.
        </Paragraph>
      </View>
    </View>
  );
}

interface DemoSitesProps {
  label: string;
}

function DemoSites({ label }: DemoSitesProps): ReactNode {
  return (
    <View className="flex-1 gap-sm p-sm">
      <Select
        variant="tonal"
        aria-label={`${label} region`}
        icon={<MapPinRegularIcon />}
        options={[
          { label: "South", value: "south" },
          { label: "East", value: "east" },
        ]}
        defaultValue="south"
        onValueChange={fn()}
      />
      <SidebarNav aria-label={label} defaultValue="/">
        <SidebarNavSection>
          <SidebarNavItem
            href="/"
            label="Dashboard"
            icon={<SquaresFourRegularIcon />}
          />
          <SidebarNavItem
            href="/sightings"
            label="Sightings"
            icon={<BinocularsRegularIcon />}
          />
          <SidebarNavItem
            href="/observers"
            label="Observers of the northern lagoons"
            icon={<UsersRegularIcon />}
          />
          <SidebarNavItem
            href="/reports"
            label="Reports"
            icon={<ChartBarRegularIcon />}
          />
        </SidebarNavSection>
      </SidebarNav>
    </View>
  );
}

/** Taller than the rail, so it scrolls. */
function DemoSightings(): ReactNode {
  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-m p-m">
      {Array.from({ length: 24 }, (_, index) => (
        <Text key={index}>{`Sighting ${String(index + 1)}`}</Text>
      ))}
    </ScrollView>
  );
}

function DemoRail(
  props: Pick<PeekRailProps, "aria-label" | "collapsed">,
): ReactNode {
  return (
    <DemoRow>
      <PeekRail {...props} className="w-[260px]">
        <DemoSites label={props["aria-label"]} />
      </PeekRail>
    </DemoRow>
  );
}

export const PreviewPeekRailStory: ThisStory = {
  name: "PeekRail Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    collapsed: true,
    "aria-label": "Sites",
    className: "w-[260px]",
    children: <DemoSites label="Sites" />,
  },
  render: (args) => (
    <DemoRow>
      <PeekRail {...args} />
    </DemoRow>
  ),
};

export const VariantsPeekRailStory: ThisStory = {
  name: "PeekRail Variants",
  render: () => (
    <Story>
      <Story.Section title="Docked">
        <DemoRail collapsed={false} aria-label="Docked sites" />
      </Story.Section>

      <Story.Section title="Collapsed">
        <DemoRail collapsed aria-label="Collapsed sites" />
      </Story.Section>

      <Story.Section title="Collapsed, pinned open">
        <DemoRail collapsed aria-label="Pinned sites" />
      </Story.Section>

      <Story.Section title="Collapsed, pinned open over a narrow row">
        <View className="w-[320px]">
          <DemoRail collapsed aria-label="Narrow sites" />
        </View>
      </Story.Section>

      <Story.Section title="Scrolling content, pinned open">
        <DemoRow>
          <PeekRail
            collapsed
            aria-label="Pinned sightings"
            className="w-[200px]"
          >
            <DemoSightings />
          </PeekRail>
        </DemoRow>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const strip of canvas.getAllByRole("button", {
      name: /^(Pinned|Narrow)/,
    })) {
      await userEvent.click(strip);
      await expect(strip).toHaveAttribute("aria-expanded", "true");
    }
    finishAnimations();
  },
};

function ToggledRail(): ReactNode {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <View className="gap-sm">
      <View className="flex-row">
        <Button
          size="sm"
          accent="neutral"
          text={collapsed ? "Dock the rail" : "Collapse the rail"}
          onPress={() => {
            setCollapsed(!collapsed);
          }}
        />
      </View>
      <DemoRow>
        <PeekRail
          collapsed={collapsed}
          aria-label="Sightings"
          className="w-[200px]"
        >
          <DemoSightings />
        </PeekRail>
      </DemoRow>
    </View>
  );
}

export const TestsPeekRailStory: ThisStory = {
  name: "PeekRail Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Peeking">
        <DemoRail collapsed aria-label="Sites" />
      </Story.Section>
      <Story.Section title="Docking and collapsing">
        <ToggledRail />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const strip = canvas.getByRole("button", { name: "Sites" });
    const outside = canvas.getAllByText("Camargue wetlands")[0]!;
    const expectOpen = async (): Promise<void> => {
      await expect(strip).toHaveAttribute("aria-expanded", "true");
      await expect(
        await canvas.findByRole("region", { name: "Sites" }),
      ).toBeVisible();
    };
    const expectClosed = async (): Promise<void> => {
      await waitFor(async () => {
        await expect(strip).toHaveAttribute("aria-expanded", "false");
      });
      await waitFor(async () => {
        await expect(
          canvas.queryByRole("region", { name: "Sites" }),
        ).not.toBeInTheDocument();
      });
    };

    await step("the strip's button is a touch target", async () => {
      const { width, height } = strip.getBoundingClientRect();
      await expect(width).toBeGreaterThanOrEqual(44);
      await expect(height).toBeGreaterThanOrEqual(44);
    });

    await step("hover opens it, leaving closes it", async () => {
      await expectClosed();
      // One session, so moving to an element leaves the previous one.
      const pointer = userEvent.setup();
      const left = outside.getBoundingClientRect().left;
      await pointer.hover(strip);
      await expectOpen();
      // Over the content beside it, which does not move.
      await expect(outside.getBoundingClientRect().left).toBe(left);
      await pointer.hover(canvas.getByRole("link", { name: "Reports" }));
      // Past the leave delay.
      await new Promise((resolve) => {
        setTimeout(resolve, 250);
      });
      await expectOpen();
      await pointer.hover(outside);
      await expectClosed();
    });

    await step("a tap pins it open, a second one closes it", async () => {
      await userEvent.pointer({ keys: "[TouchA]", target: strip });
      await expectOpen();
      await userEvent.pointer({ keys: "[TouchA]", target: strip });
      await expectClosed();
    });

    await step("the keyboard pins it, Escape closes it", async () => {
      strip.focus();
      await userEvent.keyboard("{Enter}");
      await expectOpen();
      await userEvent.tab();
      const region = canvas.getByRole("combobox", { name: "Sites region" });
      await expect(region).toHaveFocus();

      // An Escape closing the list opened from the rail leaves the rail open.
      await userEvent.keyboard("{Enter}");
      await body.findByRole("option", { name: "East" });
      await userEvent.keyboard("{Escape}");
      await waitFor(async () => {
        await expect(body.queryByRole("option")).not.toBeInTheDocument();
      });
      await expectOpen();
      await expect(region).toHaveFocus();

      await userEvent.keyboard("{Escape}");
      await expectClosed();
      await expect(strip).toHaveFocus();
    });

    await step("the content keeps its scroll position", async () => {
      const scroller = canvas
        .getByText("Sighting 1")
        .closest<HTMLElement>('[role="region"] > *')!;
      await expect(scroller.scrollHeight).toBeGreaterThan(
        scroller.clientHeight,
      );
      scroller.scrollTop = 200;
      await userEvent.click(
        canvas.getByRole("button", { name: "Collapse the rail" }),
      );
      await userEvent.click(canvas.getByRole("button", { name: "Sightings" }));
      await expect(
        canvas.getByText("Sighting 1").closest("[role=region] > *"),
      ).toBe(scroller);
      await expect(scroller.scrollTop).toBe(200);
      await userEvent.click(
        canvas.getByRole("button", { name: "Dock the rail" }),
      );
      await expect(scroller.scrollTop).toBe(200);
    });

    await step("a pin does not outlive the docking", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Collapse the rail" }),
      );
      await expect(
        canvas.getByRole("button", { name: "Sightings" }),
      ).toHaveAttribute("aria-expanded", "false");
    });
  },
};
