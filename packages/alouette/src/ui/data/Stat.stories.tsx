import { expect, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartLineRegularIcon } from "alouette-icons/phosphor-icons/ChartLine";
import { TimerRegularIcon } from "alouette-icons/phosphor-icons/Timer";
import { UsersRegularIcon } from "alouette-icons/phosphor-icons/Users";
import { type ReactNode, useId, useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Stat } from "./Stat";
import { StatTrend } from "./StatTrend";

type ThisStory = StoryObj<typeof Stat>;

export default {
  title: "alouette/Data/Stat",
  component: Stat,
  parameters: {
    componentSubtitle:
      "One key figure: what it measures, its value, and how it moved",
    docs: {
      description: {
        component: `### Usage
~~~tsx
<Box className="surface">
  <Stat
    label="Active users"
    value="48,200"
    trend={
      <StatTrend direction="up" sentiment="positive" label="12% vs last month" />
    }
  />
</Box>
~~~

- \`Stat\` draws no surface: put it in a card, or straight in a header
- \`sentiment\` is independent from \`direction\`: a churn going down is \`positive\`
- The app formats the value. A number is shown as is and rises or drops when it changes
- \`valueClassName\` sizes the figure, its loading placeholder included
- \`trendPlacement="end"\` puts the trend on the line of the figure, and the \`size\` of the \`StatTrend\` goes with it
- Under a heading that already names the figure, \`aria-labelledby\` replaces \`label\``,
      },
    },
  },
  argTypes: {
    label: { description: "What the figure measures", control: "text" },
    value: { description: "The figure", control: "text" },
    unit: { description: "Follows the value, smaller", control: "text" },
    trend: { description: "A StatTrend", control: false },
    trendPlacement: {
      description: "Below the figure, or at its end on the same line",
      control: "inline-radio",
      options: ["below", "end"],
    },
    icon: { description: "Leads the label", control: false },
    "aria-labelledby": {
      description: "The id of a text naming the figure, in place of label",
      control: false,
    },
    loading: {
      description: "Replaces the value and the trend with placeholders",
      control: "boolean",
    },
    valueClassName: { description: "Sizes the figure", control: "text" },
  },
} satisfies Meta<typeof Stat>;

function StatCard({ children }: { children: ReactNode }): ReactNode {
  return (
    <Box className="surface grow basis-full sm:basis-[45%] lg:basis-0">
      {children}
    </Box>
  );
}

function StatGrid({ loading }: { loading?: boolean }): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-md">
      <StatCard>
        <Stat
          label="Active users"
          value="48,200"
          loading={loading}
          trend={
            <StatTrend
              direction="up"
              sentiment="positive"
              label="12% vs last month"
            />
          }
        />
      </StatCard>
      <StatCard>
        <Stat
          label="Churn"
          value="1.8%"
          loading={loading}
          trend={
            <StatTrend
              direction="down"
              sentiment="positive"
              label="0.4 pts vs last month"
            />
          }
        />
      </StatCard>
      <StatCard>
        <Stat
          label="Response time"
          value={412}
          unit="ms"
          loading={loading}
          trend={
            <StatTrend
              direction="up"
              sentiment="negative"
              label="38 ms vs last month"
            />
          }
        />
      </StatCard>
      <StatCard>
        <Stat
          label="Open pull requests"
          value={23}
          loading={loading}
          trend={<StatTrend direction="flat" label="Same as last month" />}
        />
      </StatCard>
    </View>
  );
}

function HeadedStat({
  title,
  loading,
}: {
  title: string;
  loading?: boolean;
}): ReactNode {
  const titleId = useId();
  return (
    <View className="gap-xs">
      <Text
        id={titleId}
        role="heading"
        aria-level={3}
        className="font-body-bold text-lg"
      >
        {title}
      </Text>
      <Stat
        aria-labelledby={titleId}
        value="88.42 kB"
        valueClassName="text-3xl"
        loading={loading}
        trendPlacement="end"
        trend={
          <StatTrend
            size="lg"
            direction="up"
            sentiment="negative"
            label={loading ? "" : "1.02 kB"}
          />
        }
      />
    </View>
  );
}

export const StatPreviewStory: ThisStory = {
  name: "Stat Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    label: "Active users",
    value: "48,200",
    trend: (
      <StatTrend
        direction="up"
        sentiment="positive"
        label="12% vs last month"
      />
    ),
  },
  render: (args) => <Stat {...args} />,
};

export const StatVariantsStory: ThisStory = {
  name: "Stat Variants",
  render: () => (
    <Story>
      <Story.Section title="Grid of cards">
        <StatGrid />
      </Story.Section>

      <Story.Section title="Loading grid of cards">
        <StatGrid loading />
      </Story.Section>

      <Story.Section withSurface title="Content">
        <View className="flex-row flex-wrap gap-x-xxl gap-y-l">
          <Stat label="Projects" value={12} />
          <Stat label="Response time" value={412} unit="ms" />
          <Stat
            icon={<UsersRegularIcon />}
            label="Active users"
            value="48,200"
          />
          <Stat
            icon={<TimerRegularIcon />}
            label="Build time"
            value="3.4"
            unit="min"
            trend={
              <StatTrend
                direction="down"
                sentiment="positive"
                label="20 s vs last week"
              />
            }
          />
          <Box accent="brand">
            <Stat
              icon={<ChartLineRegularIcon />}
              label="In a brand scope"
              value="98.2%"
            />
          </Box>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Trends">
        <View className="flex-row flex-wrap gap-x-xxl gap-y-l">
          <View className="gap-xs">
            <StatTrend direction="up" sentiment="positive" label="up, good" />
            <StatTrend direction="up" sentiment="negative" label="up, bad" />
            <StatTrend direction="up" label="up, neutral" />
          </View>
          <View className="gap-xs">
            <StatTrend
              direction="down"
              sentiment="positive"
              label="down, good"
            />
            <StatTrend
              direction="down"
              sentiment="negative"
              label="down, bad"
            />
            <StatTrend direction="down" label="down, neutral" />
          </View>
          <View className="gap-xs">
            <StatTrend
              direction="flat"
              sentiment="positive"
              label="flat, good"
            />
            <StatTrend
              direction="flat"
              sentiment="negative"
              label="flat, bad"
            />
            <StatTrend direction="flat" label="flat, neutral" />
          </View>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Value size">
        <View className="flex-row flex-wrap items-start gap-x-xxl gap-y-l">
          <Stat
            label="text-4xl"
            value="99.98"
            unit="%"
            valueClassName="text-4xl"
          />
          <Stat
            loading
            label="text-4xl, loading"
            value="99.98"
            unit="%"
            valueClassName="text-4xl"
          />
          <Stat
            label="text-lg"
            value="99.98"
            unit="%"
            valueClassName="text-lg"
          />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Loading, value not known yet">
        <Stat
          loading
          label="Active users"
          trend={<StatTrend direction="flat" label="" />}
        />
      </Story.Section>

      <Story.Section withSurface title="Trend at the end">
        <Stat
          label="Bundle size"
          value="88.42"
          unit="kB"
          trendPlacement="end"
          trend={
            <StatTrend
              direction="up"
              sentiment="negative"
              label="1.02 kB vs main"
            />
          }
        />
      </Story.Section>

      <Story.Section withSurface title="Trend at the end, loading">
        <Stat
          loading
          label="Bundle size"
          trendPlacement="end"
          trend={<StatTrend direction="flat" label="" />}
        />
      </Story.Section>

      <Story.Section withSurface title="Trend at the end, in a narrow frame">
        <View className="w-[240px]">
          <Stat
            label="Bundle size"
            value="88.42"
            unit="kB"
            trendPlacement="end"
            trend={
              <StatTrend
                direction="up"
                sentiment="negative"
                label="1.02 kB more than the last report of the base branch"
              />
            }
          />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Trend sizes">
        <Stat
          label="sm"
          value="88.42 kB"
          trendPlacement="end"
          trend={<StatTrend size="sm" direction="up" label="1.02 kB" />}
        />
        <Stat
          label="md"
          value="88.42 kB"
          trendPlacement="end"
          trend={<StatTrend size="md" direction="up" label="1.02 kB" />}
        />
        <Stat
          label="lg"
          value="88.42 kB"
          valueClassName="text-3xl"
          trendPlacement="end"
          trend={<StatTrend size="lg" direction="up" label="1.02 kB" />}
        />
        <Stat
          label="xl"
          value="88.42 kB"
          valueClassName="text-5xl"
          trendPlacement="end"
          trend={<StatTrend size="xl" direction="up" label="1.02 kB" />}
        />
      </Story.Section>

      <Story.Section withSurface title="Named by a heading">
        <HeadedStat title="Bundle size of alouette" />
      </Story.Section>

      <Story.Section title="Long content in a narrow card">
        <View className="flex-row flex-wrap items-start gap-md">
          <Box className="surface w-[240px]">
            <Stat
              icon={<TimerRegularIcon />}
              label="Median time between the opening of a pull request and its merge"
              value="2 days 14 hours"
              trend={
                <StatTrend
                  direction="up"
                  sentiment="negative"
                  label="6 hours 20 minutes longer than the same period last year"
                />
              }
            />
          </Box>
          <Box className="surface w-[240px]">
            <Stat
              label="Requests"
              value="48,293,104"
              unit="requests per day"
              valueClassName="text-xl"
            />
          </Box>
        </View>
      </Story.Section>
    </Story>
  ),
};

function LiveStat(): ReactNode {
  const [count, setCount] = useState(23);
  return (
    <View className="items-start gap-m">
      <Stat label="Open pull requests" value={count} />
      <Button
        text="Open one"
        onPress={() => {
          setCount(count + 1);
        }}
      />
      <Button
        text="Merge one"
        onPress={() => {
          setCount(count - 1);
        }}
      />
    </View>
  );
}

export const StatTestsStory: ThisStory = {
  name: "Stat Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Loaded and loading">
        <View className="w-[320px] gap-l">
          <Stat
            icon={<UsersRegularIcon />}
            label="Loaded"
            value="48,200"
            unit="users"
            trend={
              <StatTrend
                direction="up"
                sentiment="positive"
                label="12% vs last month"
              />
            }
          />
          <Stat
            loading
            icon={<UsersRegularIcon />}
            label="Loading"
            trend={<StatTrend direction="flat" label="" />}
          />
          <Stat
            loading
            label="Reloading"
            value="48,200"
            trend={<StatTrend direction="up" label="12% vs last month" />}
          />
        </View>
      </Story.Section>
      <Story.Section withSurface title="Trends">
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
        <Stat
          label="Utilisateurs"
          value="48 200"
          trend={
            <StatTrend
              direction="up"
              sentiment="positive"
              label="12 % par rapport à mars"
              formatAriaLabel={({ label }) => `en hausse de ${label}`}
            />
          }
        />
      </Story.Section>
      <Story.Section withSurface title="Named by a heading, trend at the end">
        <HeadedStat title="Bundle size" />
        <HeadedStat loading title="Bundle size, loading" />
      </Story.Section>
      <Story.Section withSurface title="Live value">
        <LiveStat />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step(
      "the label names the group holding value and trend",
      async () => {
        const stat = canvas.getByRole("group", { name: "Loaded" });
        await expect(within(stat).getByText("48,200")).toBeVisible();
        await expect(
          within(stat).getByRole("img", {
            name: "up 12% vs last month, positive",
          }),
        ).toBeVisible();
      },
    );

    await step("the sentiment is independent from the direction", async () => {
      const churn = canvas.getByRole("group", { name: "Churn" });
      await expect(
        within(churn).getByRole("img", {
          name: "down 0.4 pts vs last month, positive",
        }),
      ).toBeVisible();
      await expect(
        canvas.getByRole("img", {
          name: "en hausse de 12 % par rapport à mars",
        }),
      ).toBeVisible();
    });

    await step("loading keeps the height and hides stale data", async () => {
      const loaded = canvas.getByRole("group", { name: "Loaded" });
      const loading = canvas.getByRole("group", { name: "Loading" });
      const reloading = canvas.getByRole("group", { name: "Reloading" });
      const height = loaded.getBoundingClientRect().height;

      await expect(loading).toHaveAttribute("aria-busy", "true");
      await expect(loading.getBoundingClientRect().height).toBeCloseTo(
        height,
        1,
      );
      await expect(reloading.getBoundingClientRect().height).toBeCloseTo(
        height,
        1,
      );
      await expect(within(reloading).queryByRole("img")).toBe(null);
    });

    await step("a heading names the group in place of the label", async () => {
      const stat = canvas.getByRole("group", { name: "Bundle size" });
      await expect(within(stat).getByText("88.42 kB")).toBeVisible();
      await expect(within(stat).queryByText("Bundle size")).toBe(null);
    });

    await step("a trend at the end sits on the line of the value", async () => {
      const stat = canvas.getByRole("group", { name: "Bundle size" });
      const loading = canvas.getByRole("group", {
        name: "Bundle size, loading",
      });
      const value = within(stat).getByText("88.42 kB").getBoundingClientRect();
      const trend = within(stat)
        .getByRole("img", { name: "up 1.02 kB, negative" })
        .getBoundingClientRect();

      await expect(trend.left).toBeGreaterThan(value.right);
      await expect(trend.bottom).toBeLessThanOrEqual(value.bottom);
      await expect(loading.getBoundingClientRect().height).toBeCloseTo(
        stat.getBoundingClientRect().height,
        1,
      );
    });

    await step("a number rises as it grows, drops as it shrinks", async () => {
      const stat = canvas.getByRole("group", { name: "Open pull requests" });
      await expect(
        getComputedStyle(within(stat).getByText("23")).animationName,
      ).toBe("none");

      await userEvent.click(canvas.getByRole("button", { name: "Open one" }));
      await expect(
        getComputedStyle(within(stat).getByText("24")).animationName,
      ).toBe("count-up");

      await userEvent.click(canvas.getByRole("button", { name: "Merge one" }));
      await expect(
        getComputedStyle(within(stat).getByText("23")).animationName,
      ).toBe("count-down");
    });
  },
};
