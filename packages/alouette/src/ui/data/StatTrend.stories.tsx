import type { Meta, StoryObj } from "@storybook/react-vite";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StatTrend } from "./StatTrend";

type ThisStory = StoryObj<typeof StatTrend>;

export default {
  title: "alouette/Data/StatTrend",
  component: StatTrend,
  parameters: {
    componentSubtitle: "How the figure of a Stat moved, and if it is good news",
    docs: {
      description: {
        component: `### Usage
~~~tsx
<Stat
  label="Churn"
  value="1.8%"
  trend={
    <StatTrend
      direction="down"
      sentiment="positive"
      label="0.4 pts vs last month"
    />
  }
/>
~~~

- \`sentiment\` is independent from \`direction\`, and never color alone: a bare arrow when neutral, in a ring when positive, in a disc when negative
- \`formatAriaLabel\` translates what assistive tech reads`,
      },
    },
  },
  argTypes: {
    direction: {
      description: "Which way the figure moved",
      control: "inline-radio",
      options: ["up", "down", "flat"],
    },
    sentiment: {
      description: "Whether that move is good news",
      control: "inline-radio",
      options: ["positive", "neutral", "negative"],
    },
    label: {
      description: "The size of the move and what it is compared to",
      control: "text",
    },
    size: {
      description: "Goes with the size of the figure",
      control: "inline-radio",
      options: ["sm", "md", "lg", "xl"],
    },
    formatAriaLabel: {
      description: "Words the trend for assistive tech",
      control: false,
    },
  },
} satisfies Meta<typeof StatTrend>;

export const StatTrendPreviewStory: ThisStory = {
  name: "StatTrend Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    direction: "up",
    sentiment: "positive",
    label: "12% vs last month",
  },
  render: (args) => <StatTrend {...args} />,
};

export const StatTrendVariantsStory: ThisStory = {
  name: "StatTrend Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Positive">
        <StatTrend
          direction="up"
          sentiment="positive"
          label="12% vs last month"
        />
        <StatTrend
          direction="down"
          sentiment="positive"
          label="12% vs last month"
        />
        <StatTrend
          direction="flat"
          sentiment="positive"
          label="Same as last month"
        />
      </Story.Section>

      <Story.Section withSurface title="Negative">
        <StatTrend
          direction="up"
          sentiment="negative"
          label="12% vs last month"
        />
        <StatTrend
          direction="down"
          sentiment="negative"
          label="12% vs last month"
        />
        <StatTrend
          direction="flat"
          sentiment="negative"
          label="Same as last month"
        />
      </Story.Section>

      <Story.Section withSurface title="Neutral">
        <StatTrend direction="up" label="12% vs last month" />
        <StatTrend direction="down" label="12% vs last month" />
        <StatTrend direction="flat" label="Same as last month" />
      </Story.Section>

      <Story.Section withSurface title="Size sm">
        <StatTrend
          size="sm"
          direction="up"
          sentiment="positive"
          label="12% vs last month"
        />
      </Story.Section>

      <Story.Section withSurface title="Size md">
        <StatTrend
          size="md"
          direction="up"
          sentiment="positive"
          label="12% vs last month"
        />
      </Story.Section>

      <Story.Section withSurface title="Size lg">
        <StatTrend
          size="lg"
          direction="up"
          sentiment="positive"
          label="12% vs last month"
        />
      </Story.Section>

      <Story.Section withSurface title="Size xl">
        <StatTrend
          size="xl"
          direction="up"
          sentiment="positive"
          label="12% vs last month"
        />
      </Story.Section>

      <Story.Section withSurface title="Label not known yet">
        <StatTrend direction="flat" label="" />
      </Story.Section>

      <Story.Section withSurface title="Translated">
        <StatTrend
          direction="up"
          sentiment="positive"
          label="12 % par rapport à mars"
          formatAriaLabel={({ label }) => `en hausse de ${label}, positif`}
        />
      </Story.Section>

      <Story.Section withSurface title="Long label in a narrow frame">
        <View className="w-[240px]">
          <StatTrend
            direction="up"
            sentiment="negative"
            label="6 hours 20 minutes longer than the same period last year"
          />
        </View>
      </Story.Section>
    </Story>
  ),
};
