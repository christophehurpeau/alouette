import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { twMerge } from "../core/twMerge";
import { AccentScope } from "../ui/containers/AccentScope";
import { Box } from "../ui/containers/Box";
import { ScopedTheme } from "../ui/containers/ScopedTheme";
import { Text } from "../ui/primitives/Text";
import { View } from "../ui/primitives/View";
import { Story } from "../ui/story-components/Story";

interface ChartKeyProps {
  /** Its `bg-chart-*`. */
  className: string;
  name: string;
  value: string;
}

function ChartKey({ className, name, value }: ChartKeyProps): ReactNode {
  return (
    <View className="flex-row items-center gap-xs">
      <View className={twMerge("size-[12px] rounded-[2px]", className)} />
      <Text className="text-sm">
        {name} <Text className="text-muted">{value}</Text>
      </Text>
    </View>
  );
}

interface ChartSampleProps {
  /** The parts of the bar, each sized by its `flex-*`. */
  parts: ReactNode;
  /** Names and values, which the color never carries alone. */
  legend: ReactNode;
}

function ChartSample({ parts, legend }: ChartSampleProps): ReactNode {
  return (
    <View className="gap-sm">
      <View
        aria-hidden
        className="h-[24px] flex-row gap-[2px] overflow-hidden rounded-[4px]"
      >
        {parts}
      </View>
      <View className="flex-row flex-wrap gap-x-m gap-y-xxs">{legend}</View>
    </View>
  );
}

function SeriesSample(): ReactNode {
  return (
    <ChartSample
      parts={
        <>
          <View className="flex-[30] bg-chart-1" />
          <View className="flex-[22] bg-chart-2" />
          <View className="flex-[16] bg-chart-3" />
          <View className="flex-[12] bg-chart-4" />
          <View className="flex-[9] bg-chart-5" />
          <View className="flex-[11] bg-chart-other" />
        </>
      }
      legend={
        <>
          <ChartKey className="bg-chart-1" name="Photos" value="30%" />
          <ChartKey className="bg-chart-2" name="Videos" value="22%" />
          <ChartKey className="bg-chart-3" name="Documents" value="16%" />
          <ChartKey className="bg-chart-4" name="Music" value="12%" />
          <ChartKey className="bg-chart-5" name="Archives" value="9%" />
          <ChartKey className="bg-chart-other" name="Other" value="11%" />
        </>
      }
    />
  );
}

function StatesSample(): ReactNode {
  return (
    <ChartSample
      parts={
        <>
          <View className="flex-[46] bg-chart-success" />
          <View className="flex-[14] bg-chart-warning" />
          <View className="flex-[12] bg-chart-danger" />
          <View className="flex-[18] bg-chart-1" />
          <View className="flex-[10] bg-chart-other" />
        </>
      }
      legend={
        <>
          <ChartKey className="bg-chart-success" name="Passed" value="46%" />
          <ChartKey className="bg-chart-warning" name="Flaky" value="14%" />
          <ChartKey className="bg-chart-danger" name="Failed" value="12%" />
          <ChartKey className="bg-chart-1" name="Running" value="18%" />
          <ChartKey className="bg-chart-other" name="Skipped" value="10%" />
        </>
      }
    />
  );
}

/** The pairs the two bars above do not hold: with a part at zero, any two touch. */
function OtherPairs(): ReactNode {
  return (
    <View className="gap-sm">
      <View
        aria-hidden
        className="h-[24px] flex-row gap-[2px] overflow-hidden rounded-[4px]"
      >
        <View className="flex-1 bg-chart-5" />
        <View className="flex-1 bg-chart-1" />
        <View className="flex-1 bg-chart-3" />
        <View className="flex-1 bg-chart-5" />
        <View className="flex-1 bg-chart-2" />
        <View className="flex-1 bg-chart-4" />
        <View className="flex-1 bg-chart-1" />
        <View className="flex-1 bg-chart-other" />
        <View className="flex-1 bg-chart-2" />
        <View className="flex-1 bg-chart-3" />
        <View className="flex-1 bg-chart-other" />
        <View className="flex-1 bg-chart-4" />
      </View>
      <View
        aria-hidden
        className="h-[24px] flex-row gap-[2px] overflow-hidden rounded-[4px]"
      >
        <View className="flex-1 bg-chart-success" />
        <View className="flex-1 bg-chart-1" />
        <View className="flex-1 bg-chart-warning" />
        <View className="flex-1 bg-chart-other" />
        <View className="flex-1 bg-chart-success" />
        <View className="flex-1 bg-chart-danger" />
        <View className="flex-1 bg-chart-other" />
      </View>
    </View>
  );
}

/** The second bar is being read: its ground changes, and its value is written. */
function ReadSample(): ReactNode {
  return (
    <View className="gap-xs">
      <Text className="text-sm">
        Tuesday <Text className="text-muted">82 reviews</Text>
      </Text>
      <View aria-hidden className="h-[120px] w-[200px] flex-row">
        <View className="flex-1 items-center justify-end">
          <View className="h-[45%] w-[24px] rounded-t-[4px] bg-chart-1" />
        </View>
        <View className="flex-1 items-center justify-end bg-highlight-accent">
          <View className="h-[80%] w-[24px] rounded-t-[4px] bg-chart-1" />
        </View>
        <View className="flex-1 items-center justify-end">
          <View className="h-[60%] w-[24px] rounded-t-[4px] bg-chart-1" />
        </View>
        <View className="flex-1 items-center justify-end">
          <View className="h-[30%] w-[24px] rounded-t-[4px] bg-chart-1" />
        </View>
      </View>
    </View>
  );
}

export default {
  title: "alouette/Config/Chart colors",
  parameters: {
    componentSubtitle:
      "The fills of marks that carry data: five series and the rest, or three states",
  },
} satisfies Meta;

export const ChartColorsVariantsStory: StoryObj = {
  name: "Chart Colors Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Series">
        <SeriesSample />
      </Story.Section>

      <Story.Section withSurface title="States">
        <StatesSample />
      </Story.Section>

      <Story.Section withSurface title="Any two may touch">
        <OtherPairs />
      </Story.Section>

      <Story.Section withSurface title="The mark being read">
        <ReadSample />
      </Story.Section>

      <Story.Section title="On each ground">
        <View className="gap-xs">
          <Text className="text-sm text-muted">screen</Text>
          <SeriesSample />
        </View>
        <View className="gap-sm rounded-sm bg-highlight p-m">
          <Text className="text-sm text-muted">highlight</Text>
          <SeriesSample />
        </View>
        <Box accent="info" className="surface surface-sm gap-sm">
          <Text className="text-sm text-muted">info surface</Text>
          <StatesSample />
        </Box>
      </Story.Section>
    </Story>
  ),
};

interface ChartProbeProps {
  label: string;
}

function ChartProbe({ label }: ChartProbeProps): ReactNode {
  return (
    <View className="gap-xxs">
      <Text className="text-xs text-muted">{label}</Text>
      <View aria-label={label} className="h-3 w-20 bg-chart-1" />
    </View>
  );
}

export const ChartColorsTestsStory: StoryObj = {
  name: "Chart Colors Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="An accent leaves them, the mode changes them">
        <ChartProbe label="light" />
        <AccentScope accent="danger">
          <ChartProbe label="light danger" />
        </AccentScope>
        <ScopedTheme theme="dark">
          <ChartProbe label="dark" />
          <AccentScope accent="danger">
            <ChartProbe label="dark danger" />
          </AccentScope>
        </ScopedTheme>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fillOf = (label: string): string =>
      getComputedStyle(canvas.getByLabelText(label)).backgroundColor;

    await expect(fillOf("light")).toBe("rgb(38, 132, 237)");
    await expect(fillOf("light danger")).toBe(fillOf("light"));
    await expect(fillOf("dark")).toBe("rgb(69, 161, 248)");
    await expect(fillOf("dark danger")).toBe(fillOf("dark"));
  },
};
