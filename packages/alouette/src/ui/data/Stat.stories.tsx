import { expect, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartLineRegularIcon } from "alouette-icons/phosphor-icons/ChartLine";
import { TimerRegularIcon } from "alouette-icons/phosphor-icons/Timer";
import { UsersRegularIcon } from "alouette-icons/phosphor-icons/Users";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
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
- \`valueClassName\` sizes the figure, its loading placeholder included`,
      },
    },
  },
  argTypes: {
    label: { description: "What the figure measures", control: "text" },
    value: { description: "The figure", control: "text" },
    unit: { description: "Follows the value, smaller", control: "text" },
    trend: { description: "A StatTrend", control: false },
    icon: { description: "Leads the label", control: false },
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
