import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { ChartLegend, type ChartLegendProps } from "./ChartLegend";

type ThisStory = StoryObj<typeof ChartLegend>;

export default {
  title: "alouette/Data/ChartLegend",
  component: ChartLegend,
  parameters: {
    componentSubtitle:
      "The key of a chart: what each color stands for, and how much it amounts to",
  },
  argTypes: {
    entries: { control: "object" },
    "aria-label": { control: "text" },
  },
} satisfies Meta<typeof ChartLegend>;

export const ChartLegendPreviewStory: ThisStory = {
  name: "ChartLegend Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    entries: [
      { key: "merged", label: "Merged", colorClassName: "bg-mark-success" },
      { key: "closed", label: "Closed", colorClassName: "bg-mark-danger" },
    ],
  },
};

function StorageLegend(
  props: Pick<ChartLegendProps, "aria-label" | "className">,
): ReactNode {
  return (
    <ChartLegend
      entries={[
        {
          key: "photos",
          label: "Photos",
          colorClassName: "bg-mark-brand",
          valueLabel: "48.2 GB",
        },
        {
          key: "videos",
          label: "Videos",
          colorClassName: "bg-mark-brand-opposed",
          valueLabel: "31 GB",
        },
        {
          key: "documents",
          label: "Documents",
          colorClassName: "bg-mark-brand-near",
          valueLabel: "0 GB",
        },
        {
          key: "free",
          label: "Free",
          colorClassName: "bg-mark-neutral",
          valueLabel: "20.8 GB",
        },
      ]}
      {...props}
    />
  );
}

export const ChartLegendVariantsStory: ThisStory = {
  name: "ChartLegend Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Names">
        <ChartLegend
          entries={[
            {
              key: "europe",
              label: "Europe",
              colorClassName: "bg-mark-brand",
            },
            {
              key: "america",
              label: "America",
              colorClassName: "bg-mark-brand-opposed",
            },
            {
              key: "asia",
              label: "Asia",
              colorClassName: "bg-mark-brand-near",
            },
            {
              key: "africa",
              label: "Africa",
              colorClassName: "bg-mark-brand-far",
            },
            {
              key: "other",
              label: "Unknown",
              colorClassName: "bg-mark-neutral",
            },
          ]}
        />
      </Story.Section>

      <Story.Section withSurface title="States">
        <ChartLegend
          entries={[
            {
              key: "merged",
              label: "Merged",
              colorClassName: "bg-mark-success",
            },
            { key: "open", label: "Open", colorClassName: "bg-mark-info" },
            {
              key: "stale",
              label: "Stale",
              colorClassName: "bg-mark-warning",
            },
            {
              key: "closed",
              label: "Closed",
              colorClassName: "bg-mark-danger",
            },
          ]}
        />
      </Story.Section>

      <Story.Section withSurface title="Names and values">
        <StorageLegend />
      </Story.Section>

      <Story.Section withSurface title="One color at several strengths">
        <ChartLegend
          entries={[
            {
              key: "2024",
              label: "2024",
              colorClassName: "bg-mark-brand opacity-60",
            },
            { key: "2026", label: "2026", colorClassName: "bg-mark-brand" },
          ]}
        />
      </Story.Section>

      <Story.Section withSurface title="In a column">
        <StorageLegend className="flex-col" />
      </Story.Section>

      <Story.Section withSurface title="Narrow">
        <View className="w-[240px] gap-l">
          <StorageLegend />
          <ChartLegend
            entries={[
              {
                key: "long-name",
                label: "Pull requests merged without waiting for a review",
                colorClassName: "bg-mark-brand",
              },
              {
                key: "long-value",
                label: "Continuous integration of octo-org",
                colorClassName: "bg-mark-brand-opposed",
                valueLabel: "1,260 of 3,000 minutes this month",
              },
            ]}
          />
        </View>
      </Story.Section>

      <Story.Section title="Outside a surface, and in an accented one">
        <StorageLegend />
        <Box accent="info" className="surface">
          <StorageLegend />
        </Box>
      </Story.Section>
    </Story>
  ),
};

export const ChartLegendTestsStory: ThisStory = {
  name: "ChartLegend Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Storage">
        <StorageLegend aria-label="Storage by type" />
      </Story.Section>
      <Story.Section title="Names">
        <ChartLegend
          aria-label="Outcomes"
          entries={[
            {
              key: "merged",
              label: "Merged",
              colorClassName: "bg-mark-success",
            },
          ]}
        />
        <Text className="text-sm">Merged</Text>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const entriesOf = (name: string): HTMLElement[] =>
      within(canvas.getByRole("list", { name })).getAllByRole("listitem");

    // The name then the value, parted for a screen reader.
    await expect(
      entriesOf("Storage by type").map((entry) => entry.textContent),
    ).toEqual([
      "Photos, 48.2 GB",
      "Videos, 31 GB",
      "Documents, 0 GB",
      "Free, 20.8 GB",
    ]);
    await expect(entriesOf("Outcomes")[0]!).toHaveTextContent(/^Merged$/);

    // Each key has the color of its series.
    const keyColors = entriesOf("Storage by type").map(
      (entry) =>
        getComputedStyle(entry.querySelector(".keep-color")!).backgroundColor,
    );
    await expect(new Set(keyColors).size).toBe(4);
  },
};
