import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Separator } from "../stacks/Separator";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { Sparkline } from "./Sparkline";

type ThisStory = StoryObj<typeof Sparkline>;

type Shape =
  | "empty"
  | "falling"
  | "flat"
  | "gaps"
  | "rising"
  | "single point"
  | "volatile";

function seriesOf(shape: Shape): (number | null)[] {
  switch (shape) {
    case "rising":
      return [12, 14, 13, 17, 16, 21, 20, 24, 23, 28, 31, 30, 36, 38];
    case "falling":
      return [38, 37, 39, 33, 34, 29, 27, 28, 22, 20, 21, 16, 13, 12];
    case "flat":
      return [20, 20, 20, 20, 20, 20, 20, 20];
    case "volatile":
      return [18, 34, 12, 38, 20, 31, 9, 27, 40, 15, 33, 11, 36, 24];
    case "gaps":
      return [14, 18, 16, null, null, 24, null, 22, 27, 25, null, 33, 36];
    case "single point":
      return [20];
    case "empty":
    default:
      return [];
  }
}

interface ShapeSparklineProps {
  shape: Shape;
  accent?: AccentOrNeutral;
  area?: boolean;
  showLast?: boolean;
  width?: number;
  height?: number;
  className?: string;
}

function ShapeSparkline({ shape, ...props }: ShapeSparklineProps): ReactNode {
  return (
    <Sparkline
      data={seriesOf(shape)}
      aria-label={`Sessions over the last 14 days, ${shape}`}
      {...props}
    />
  );
}

interface AllShapesProps {
  area?: boolean;
  showLast?: boolean;
}

function AllShapes(props: AllShapesProps): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      <StoryGrid.Col title="Rising">
        <ShapeSparkline shape="rising" {...props} />
      </StoryGrid.Col>
      <StoryGrid.Col title="Falling">
        <ShapeSparkline shape="falling" {...props} />
      </StoryGrid.Col>
      <StoryGrid.Col title="Volatile">
        <ShapeSparkline shape="volatile" {...props} />
      </StoryGrid.Col>
      <StoryGrid.Col title="Flat">
        <ShapeSparkline shape="flat" {...props} />
      </StoryGrid.Col>
      <StoryGrid.Col title="Gaps">
        <ShapeSparkline shape="gaps" {...props} />
      </StoryGrid.Col>
      <StoryGrid.Col title="Single point">
        <ShapeSparkline shape="single point" {...props} />
      </StoryGrid.Col>
      <StoryGrid.Col title="Empty">
        <ShapeSparkline shape="empty" {...props} />
      </StoryGrid.Col>
    </StoryGrid.Row>
  );
}

interface MetricRowProps {
  name: string;
  value: string;
  shape: Shape;
}

function MetricRow({ name, value, shape }: MetricRowProps): ReactNode {
  return (
    <View className="flex-row items-center gap-m py-sm">
      <Text numberOfLines={1} className="flex-1 text-base">
        {name}
      </Text>
      <ShapeSparkline showLast shape={shape} />
      <Text className="w-[64px] text-right font-body-bold text-base">
        {value}
      </Text>
    </View>
  );
}

interface RegionSparklinesProps {
  min?: number;
  max?: number;
}

function RegionSparklines({ min, max }: RegionSparklinesProps): ReactNode {
  return (
    <View className="flex-row gap-m">
      <Sparkline
        data={[82, 85, 84, 90, 88, 94, 97]}
        min={min}
        max={max}
        aria-label="Sessions in Europe this week, high and rising"
      />
      <Sparkline
        data={[41, 44, 40, 47, 45, 50, 49]}
        min={min}
        max={max}
        aria-label="Sessions in America this week, average and rising"
      />
      <Sparkline
        data={[6, 9, 7, 8, 12, 10, 13]}
        min={min}
        max={max}
        aria-label="Sessions in Asia this week, low and rising"
      />
    </View>
  );
}

export default {
  title: "alouette/Data/Sparkline",
  component: Sparkline,
  parameters: {
    componentSubtitle:
      "A word-sized line showing the shape of a series beside its figure",
  },
  argTypes: {
    data: {
      description:
        "The series, oldest first. `null` or a non-finite number is a gap",
      control: "object",
    },
    accent: {
      description: "Ink of the line",
      control: "select",
      options: neutralAndAccents,
      table: { defaultValue: { summary: "inherited, or brand" } },
    },
    area: {
      description: "Tints the area under the line",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    showLast: {
      description: "Puts a dot on the latest known value",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    min: {
      description: "Value at the bottom, the lowest of `data` by default",
      control: "number",
    },
    max: {
      description: "Value at the top, the highest of `data` by default",
      control: "number",
    },
    width: {
      description: "Width in px, in place of a `w-*` class",
      control: "number",
      table: { defaultValue: { summary: "80" } },
    },
    height: {
      description: "Height in px, in place of a `h-*` class",
      control: "number",
      table: { defaultValue: { summary: "24" } },
    },
    "aria-label": {
      description:
        "The trend in words. Required, unless `aria-hidden` says the text beside it already tells it",
      control: "text",
    },
  },
} satisfies Meta<typeof Sparkline>;

export const SparklinePreviewStory: ThisStory = {
  name: "Sparkline Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    data: [12, 14, 13, 17, 16, 21, 20, 24, 23, 28, 31, 30, 36, 38],
    "aria-label": "Sessions over the last 14 days, rising",
  },
};

export const SparklineVariantsStory: ThisStory = {
  name: "Sparkline Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Shapes">
        <AllShapes />
      </Story.Section>

      <Story.Section withSurface title="Last value">
        <AllShapes showLast />
      </Story.Section>

      <Story.Section withSurface title="Area">
        <AllShapes area showLast />
      </Story.Section>

      <Story.Section withSurface title="Accents">
        <StoryGrid.Row flexWrap>
          {neutralAndAccents.map((accent) => (
            <StoryGrid.Col key={accent} title={accent}>
              <ShapeSparkline area showLast shape="rising" accent={accent} />
            </StoryGrid.Col>
          ))}
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section withSurface title="Domain">
        <Story.SubSection title="Each its own">
          <RegionSparklines />
        </Story.SubSection>
        <Story.SubSection title="Shared, min=0 max=100">
          <RegionSparklines min={0} max={100} />
        </Story.SubSection>
        <Story.SubSection title="Values out of it, min=15 max=30">
          <Sparkline
            data={[12, 14, 13, 17, 16, 21, 20, 24, 23, 28, 31, 30, 36, 38]}
            min={15}
            max={30}
            aria-label="Sessions over the last 14 days, rising past the range"
          />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Sizes">
        <View className="flex-row flex-wrap items-center gap-m">
          <ShapeSparkline showLast shape="volatile" width={48} height={16} />
          <ShapeSparkline showLast shape="volatile" />
          <ShapeSparkline showLast shape="volatile" width={160} height={48} />
        </View>
        <ShapeSparkline
          area
          showLast
          shape="volatile"
          className="h-[64px] w-full"
        />
      </Story.Section>

      <Story.Section title="Beside a figure">
        <View className="flex-row items-center gap-xs">
          <Text className="text-base">12,480 sessions</Text>
          <ShapeSparkline showLast shape="rising" />
          <Text className="text-base">since the 1st</Text>
        </View>
        <View className="surface surface-sm w-[240px] gap-xs">
          <Text className="text-sm text-muted">Sessions</Text>
          <View className="flex-row items-center justify-between gap-m">
            <Text className="font-heading-bold text-xl">12,480</Text>
            <ShapeSparkline area showLast shape="rising" height={32} />
          </View>
        </View>
      </Story.Section>

      <Story.Section title="In a list">
        <View className="surface surface-sm max-w-[400px]">
          <MetricRow name="Sessions" value="12,480" shape="rising" />
          <Separator />
          <MetricRow name="Sign-ups" value="312" shape="volatile" />
          <Separator />
          <MetricRow
            name="Average time to the first answer"
            value="4 min"
            shape="falling"
          />
          <Separator />
          <MetricRow name="Open incidents" value="20" shape="flat" />
          <Separator />
          <MetricRow name="Imports" value="36" shape="gaps" />
        </View>
      </Story.Section>
    </Story>
  ),
};

function pathsOf(sparkline: Element): SVGPathElement[] {
  return [...sparkline.querySelectorAll("path")];
}

/** The corners of what a stroke covers, in px of the page. */
function strokeBounds(path: SVGPathElement): {
  left: number;
  right: number;
  top: number;
  bottom: number;
} {
  const matrix = path.getScreenCTM();
  if (!matrix) throw new Error("Expected a rendered path");
  const { x, y, width, height } = path.getBBox();
  const topLeft = new DOMPoint(x, y).matrixTransform(matrix);
  const bottomRight = new DOMPoint(x + width, y + height).matrixTransform(
    matrix,
  );
  const spill = Number(path.getAttribute("stroke-width")) / 2;
  return {
    left: topLeft.x - spill,
    right: bottomRight.x + spill,
    top: topLeft.y - spill,
    bottom: bottomRight.y + spill,
  };
}

export const SparklineTestsStory: ThisStory = {
  name: "Sparkline Tests",
  parameters: { chromatic: { disableSnapshot: true }, layout: "padded" },
  render: () => (
    <View className="gap-m">
      <ShapeSparkline shape="volatile" />
      <ShapeSparkline shape="gaps" />
      <ShapeSparkline shape="empty" />
      <ShapeSparkline shape="single point" />
      <Sparkline
        area
        showLast
        data={[3, 9, 1, 7]}
        accent="neutral"
        className="h-[16px] w-full"
        aria-label="Stretched by classes"
      />
      <Sparkline
        showLast
        data={[1, 4, 2]}
        width={120}
        height={40}
        className="w-full"
        aria-label="Sized by numbers"
      />
      <View aria-label="Decorative">
        <Sparkline aria-hidden data={[1, 2, 3]} />
      </View>
    </View>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const volatile = canvas.getByRole("img", {
      name: "Sessions over the last 14 days, volatile",
    });
    const gaps = canvas.getByRole("img", {
      name: "Sessions over the last 14 days, gaps",
    });
    const empty = canvas.getByRole("img", {
      name: "Sessions over the last 14 days, empty",
    });
    const single = canvas.getByRole("img", {
      name: "Sessions over the last 14 days, single point",
    });
    const stretched = canvas.getByRole("img", { name: "Stretched by classes" });
    const sized = canvas.getByRole("img", { name: "Sized by numbers" });

    await step("a decorative sparkline is not announced", async () => {
      const decorative = canvas.getByLabelText("Decorative");
      await expect(within(decorative).queryByRole("img")).toBe(null);
      await expect(decorative.querySelector("path")).not.toBe(null);
    });

    await step("a segment joins each pair of values", async () => {
      const [line, ...others] = pathsOf(volatile);
      if (!line) throw new Error("Expected the line");
      await expect(others).toHaveLength(0);
      await expect(line.getAttribute("d")?.match(/M/g)).toHaveLength(1);
      await expect(line.getAttribute("d")?.match(/L/g)).toHaveLength(13);
    });

    await step("a missing value breaks the line", async () => {
      const [line, isolated] = pathsOf(gaps);
      if (!line || !isolated) throw new Error("Expected a line and a dot");
      await expect(line.getAttribute("d")?.match(/M/g)).toHaveLength(3);
      await expect(isolated.getAttribute("d")?.match(/M/g)).toHaveLength(1);
    });

    await step("an empty series keeps its box", async () => {
      await expect(pathsOf(empty)).toHaveLength(0);
      const { width, height } = empty.getBoundingClientRect();
      await expect([width, height]).toEqual([80, 24]);
    });

    await step("numbers size the box before classes", async () => {
      const { width, height } = sized.getBoundingClientRect();
      await expect([width, height]).toEqual([120, 40]);
      await expect(stretched.getBoundingClientRect().height).toBe(16);
      await expect(stretched.getBoundingClientRect().width).toBeGreaterThan(
        120,
      );
    });

    await step("nothing is drawn out of the box", async () => {
      for (const sparkline of [volatile, gaps, single, stretched, sized]) {
        const box = sparkline.getBoundingClientRect();
        const strokes = pathsOf(sparkline).filter((path) =>
          path.hasAttribute("stroke"),
        );
        await expect(strokes.length).toBeGreaterThan(0);
        for (const stroke of strokes) {
          const bounds = strokeBounds(stroke);
          await expect(bounds.left).toBeGreaterThanOrEqual(box.left);
          await expect(bounds.right).toBeLessThanOrEqual(box.right);
          await expect(bounds.top).toBeGreaterThanOrEqual(box.top);
          await expect(bounds.bottom).toBeLessThanOrEqual(box.bottom);
        }
      }
    });

    await step("the ink is the accent of the scope", async () => {
      const inkOf = (sparkline: Element): string => {
        const svg = sparkline.querySelector("svg");
        if (!svg) throw new Error("Expected the svg");
        return getComputedStyle(svg).color;
      };
      // light_brand's --color-accent (#07556D).
      await expect(inkOf(volatile)).toBe("rgb(7, 85, 109)");
      await expect(inkOf(stretched)).not.toBe(inkOf(volatile));
    });
  },
};
