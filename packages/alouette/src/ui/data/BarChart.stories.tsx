import {
  expect,
  fireEvent,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { BarChart, type BarChartProps } from "./BarChart";
import { ChartLegend } from "./ChartLegend";
import type { BarChartBar } from "./barChartGeometry";
import type { ChartSeries } from "./chartSeries";

type ThisStory = StoryObj<typeof BarChart>;

export default {
  title: "alouette/Data/BarChart",
  component: BarChart,
  parameters: {
    componentSubtitle:
      "One bar per period over an axis that starts at zero: counts per week, two series per year",
  },
  argTypes: {
    bars: { control: "object" },
    series: { control: "object" },
    layout: { control: "inline-radio", options: ["grouped", "stacked"] },
    ticks: { control: "object" },
    referenceLines: { control: "object" },
    formatTick: { control: false },
    "aria-label": { control: "text" },
  },
} satisfies Meta<typeof BarChart>;

function formatCount(count: number): string {
  return count.toLocaleString("en-US");
}

/** Of a period `days` after the first one, a Monday. */
function formatDay(days: number): string {
  return new Date(Date.UTC(2026, 8, 7 + days)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** From 0 to 1, different from one index to the next but the same each time. */
function vary(index: number, seed = 0): number {
  const value = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43_758.5453;
  return value - Math.floor(value);
}

export const BarChartPreviewStory: ThisStory = {
  name: "BarChart Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "61 pull requests merged over 6 weeks",
    series: [
      { key: "merged", label: "Merged", colorClassName: "bg-mark-brand" },
    ],
    bars: [6, 9, 14, 8, 11, 13].map((merged, index) => ({
      key: String(index),
      label: formatDay(index * 7),
      values: { merged },
      description: `${merged} merged, week of ${formatDay(index * 7)}`,
    })),
    formatTick: formatCount,
  },
  render: (args) => (
    <View className="max-w-[480px]">
      <BarChart {...args} />
    </View>
  ),
};

interface MergedProps extends Partial<
  Pick<BarChartProps, "aria-label" | "className" | "referenceLines">
> {
  /** How many periods. */
  count: number;
  /** Days between two periods. */
  step?: number;
  /** About the highest count. */
  scale?: number;
  /** Of the bars whose value is written. */
  written?: readonly number[];
}

/** One series over periods, some of them at zero. */
function Merged({
  count,
  step = 7,
  scale = 14,
  written = [],
  "aria-label": ariaLabel = `Pull requests merged over ${count} periods`,
  ...props
}: MergedProps): ReactNode {
  return (
    <BarChart
      {...props}
      aria-label={ariaLabel}
      series={[
        { key: "merged", label: "Merged", colorClassName: "bg-mark-brand" },
      ]}
      bars={Array.from({ length: count }, (_, index): BarChartBar => {
        const isWeekend = step === 1 && index % 7 > 4;
        const merged = isWeekend ? 0 : Math.round(vary(index) * scale);
        return {
          key: String(index),
          label: formatDay(index * step),
          values: { merged },
          valueLabel: written.includes(index) ? formatCount(merged) : undefined,
          description: `${formatCount(merged)} merged, ${formatDay(index * step)}`,
        };
      })}
      formatTick={formatCount}
    />
  );
}

/** What became of the pull requests opened each week. */
function Outcomes({ className }: Pick<BarChartProps, "className">): ReactNode {
  const series: ChartSeries[] = [
    { key: "merged", label: "Merged", colorClassName: "bg-mark-success" },
    { key: "closed", label: "Closed", colorClassName: "bg-mark-danger" },
    { key: "open", label: "Open", colorClassName: "bg-mark-info" },
  ];
  const weeks = Array.from({ length: 14 }, (_, index) => ({
    merged: 2 + Math.round(vary(index) * 10),
    closed: Math.round(vary(index, 1) * 2),
    open: index > 10 ? index - 9 : 0,
  }));
  return (
    <View className="gap-sm">
      <ChartLegend
        entries={series.map((item) => ({
          ...item,
          valueLabel: formatCount(
            weeks.reduce(
              (sum, week) => sum + week[item.key as keyof typeof week],
              0,
            ),
          ),
        }))}
      />
      <BarChart
        aria-label="Pull requests opened over 14 weeks, by outcome"
        className={className}
        layout="stacked"
        series={series}
        bars={weeks.map((values, index) => ({
          key: String(index),
          label: formatDay(index * 7),
          values,
          description: `${values.merged} merged, ${values.closed} closed, ${values.open} open, week of ${formatDay(index * 7)}`,
        }))}
        formatTick={formatCount}
      />
    </View>
  );
}

interface VisitsProps extends Pick<BarChartProps, "referenceLines"> {
  /** Out of 5, the last one being all the others together. */
  seriesCount: number;
  count: number;
  layout: NonNullable<BarChartProps["layout"]>;
  className?: string;
}

/** Visits of several sites. */
function Visits({
  seriesCount,
  count,
  layout,
  ...props
}: VisitsProps): ReactNode {
  const series: ChartSeries[] = [
    { key: "docs", label: "Docs", colorClassName: "bg-mark-brand" },
    { key: "blog", label: "Blog", colorClassName: "bg-mark-brand-opposed" },
    { key: "shop", label: "Shop", colorClassName: "bg-mark-brand-near" },
    { key: "forum", label: "Forum", colorClassName: "bg-mark-brand-far" },
    { key: "others", label: "Others", colorClassName: "bg-mark-neutral" },
  ].slice(0, seriesCount);
  return (
    <View className="gap-sm">
      <ChartLegend entries={series} />
      <BarChart
        aria-label={`Visits of ${seriesCount} sites over ${count} weeks, ${layout}`}
        {...props}
        layout={layout}
        series={series}
        bars={Array.from({ length: count }, (_, index) => {
          const counts = series.map((_item, seriesIndex) =>
            Math.round(200 + vary(index, seriesIndex) * 900),
          );
          return {
            key: String(index),
            label: formatDay(index * 7),
            values: Object.fromEntries(
              series.map(({ key }, seriesIndex) => [key, counts[seriesIndex]]),
            ),
            description: `${series.map(({ label }, seriesIndex) => `${label} ${formatCount(counts[seriesIndex] ?? 0)}`).join(", ")}, week of ${formatDay(index * 7)}`,
          };
        })}
        formatTick={formatCount}
      />
    </View>
  );
}

interface QuartersProps
  extends
    Omit<BarChartProps, "aria-label" | "bars" | "formatTick" | "series">,
    Partial<Pick<BarChartProps, "aria-label" | "formatTick">> {
  /** The web and the store, by period. */
  values: readonly (readonly [web: number | null, store: number | null])[];
}

/** Two series over the quarters, for values chosen one by one. */
function Quarters({
  values,
  "aria-label": ariaLabel = "Orders per quarter",
  formatTick = formatCount,
  ...props
}: QuartersProps): ReactNode {
  const textOf = (value: number | null): string =>
    value === null ? "not known" : formatCount(value);
  return (
    <BarChart
      {...props}
      aria-label={ariaLabel}
      series={[
        { key: "web", label: "Web", colorClassName: "bg-mark-brand" },
        {
          key: "store",
          label: "Store",
          colorClassName: "bg-mark-brand-opposed",
        },
      ]}
      bars={values.map(([web, store], index) => ({
        key: `q${index + 1}`,
        label: `Q${index + 1}`,
        values: { web, store },
        description: `Q${index + 1}, web ${textOf(web)}, store ${textOf(store)}`,
      }))}
      formatTick={formatTick}
    />
  );
}

interface SurveysProps extends Partial<
  Pick<BarChartProps, "aria-label" | "className">
> {
  withValues?: boolean;
}

/** Counted at uneven intervals. */
function Surveys({
  withValues = false,
  "aria-label": ariaLabel = "From 8,420 members in 1971 to 12,310 in 2025",
  className,
}: SurveysProps): ReactNode {
  const counts: [year: number, members: number][] = [
    [1971, 8420],
    [1979, 9105],
    [1986, 9870],
    [1995, 10_460],
    [2000, 10_215],
    [2008, 11_020],
    [2014, 11_690],
    [2019, 12_045],
    [2025, 12_310],
  ];
  return (
    <BarChart
      aria-label={ariaLabel}
      className={className}
      series={[
        { key: "count", label: "Members", colorClassName: "bg-mark-brand" },
      ]}
      bars={counts.map(([year, count], index) => ({
        key: String(year),
        label: String(year),
        position: year,
        values: { count },
        valueLabel:
          withValues && (index === 0 || index === counts.length - 1)
            ? formatCount(count)
            : undefined,
        description: `${formatCount(count)} members in ${year}`,
      }))}
      formatTick={formatCount}
    />
  );
}

interface TitledProps {
  title: string;
  children: ReactNode;
}

function Titled({ title, children }: TitledProps): ReactNode {
  return (
    <View className="gap-xs">
      <Text className="text-sm text-muted">{title}</Text>
      {children}
    </View>
  );
}

export const BarChartVariantsStory: ThisStory = {
  name: "BarChart Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="One series">
        <View className="max-w-[640px]">
          <Merged count={14} />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Stacked">
        <View className="max-w-[640px] gap-xl">
          <Outcomes />
          <Visits seriesCount={5} count={10} layout="stacked" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Side by side">
        <View className="max-w-[640px] gap-xl">
          <Visits seriesCount={2} count={11} layout="grouped" />
          <Visits seriesCount={3} count={5} layout="grouped" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="From one bar to ninety">
        <View className="max-w-[640px] gap-xl">
          <Merged count={1} className="h-[140px]" />
          <Merged count={2} className="h-[140px]" />
          <Merged count={5} className="h-[140px]" />
          <Merged count={52} className="h-[140px]" />
          <Merged count={90} step={1} className="h-[140px]" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Zero, missing and tiny values">
        <View className="max-w-[480px] gap-xl">
          <Titled title="Side by side: a zero in Q2, a value not known in Q3, a tiny one in Q4">
            <Quarters
              className="h-[140px]"
              values={[
                [820, 410],
                [760, 0],
                [690, null],
                [900, 1],
                [null, null],
              ]}
            />
          </Titled>
          <Titled title="Stacked: a zero in Q2, a store not known in Q3, nothing known in Q5">
            <Quarters
              layout="stacked"
              className="h-[140px]"
              values={[
                [820, 410],
                [0, 0],
                [690, null],
                [900, 1],
                [null, null],
                [1, 1],
              ]}
            />
          </Titled>
          <Titled title="Everything at zero">
            <Quarters
              className="h-[140px]"
              values={[
                [0, 0],
                [0, 0],
              ]}
            />
          </Titled>
          <Titled title="No bars">
            <Quarters className="h-[140px]" values={[]} />
          </Titled>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Ticks given by the app">
        <View className="max-w-[480px] gap-xl">
          <Titled title="A share of everything">
            <Quarters
              className="h-[140px]"
              ticks={[0, 25, 50, 75, 100]}
              formatTick={(percent) => `${percent}%`}
              values={[
                [12, 31],
                [18, 27],
                [22, 64],
              ]}
            />
          </Titled>
          <Titled title="Minutes, read in hours">
            <Quarters
              className="h-[140px]"
              ticks={[0, 360, 720, 1080]}
              formatTick={(minutes) => `${minutes / 60}h`}
              values={[
                [610, 340],
                [1040, 210],
                [730, 95],
              ]}
            />
          </Titled>
          <Titled title="Long texts">
            <Quarters
              className="h-[140px]"
              formatTick={(amount) => `${formatCount(amount)} EUR per night`}
              values={[
                [3120, 2410],
                [3380, 2290],
                [3540, 2470],
              ]}
            />
          </Titled>
        </View>
      </Story.Section>

      <Story.Section
        withSurface
        title="Values on bars, at the scale of the years"
      >
        <View className="max-w-[640px] gap-xl">
          <Surveys />
          <Titled title="With the first and the last values">
            <Surveys withValues />
          </Titled>
          <Titled title="Values that would touch: the last, then the highest">
            <Merged count={14} scale={1300} written={[0, 9, 12, 13]} />
          </Titled>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Reference lines">
        <View className="max-w-[640px] gap-xl">
          <Merged
            count={30}
            step={1}
            scale={4200}
            referenceLines={[{ value: 5000, label: "Limit 5,000" }]}
          />
          <Titled title="A limit that was raised, and bars over it">
            <Merged
              count={30}
              step={1}
              scale={9000}
              referenceLines={[
                { value: 5000, label: "Limit 5,000", to: "20" },
                { value: 8000, label: "Limit 8,000", from: "21" },
              ]}
            />
          </Titled>
          <Titled title="A limit that came back to what it was">
            <Merged
              count={30}
              step={1}
              scale={4200}
              referenceLines={[
                { value: 5000, label: "Limit 5,000", to: "9" },
                { value: 3000, label: "Limit 3,000", from: "10", to: "19" },
                { value: 5000, label: "Limit 5,000", from: "20" },
              ]}
            />
          </Titled>
          <Titled title="With every color">
            <Visits
              seriesCount={5}
              count={12}
              layout="stacked"
              referenceLines={[
                { value: 2800, label: "Target 2,800" },
                { value: 1100, label: "Floor 1,100" },
              ]}
            />
          </Titled>
          <Titled title="Two lines with long names, in 311px">
            <View className="w-[311px]">
              <Merged
                count={14}
                referenceLines={[
                  { value: 12, label: "What the team aims for each week, 12" },
                  { value: 7.5, label: "Average 7.5" },
                ]}
              />
            </View>
          </Titled>
        </View>
      </Story.Section>

      <Story.Section withSurface title="On a phone">
        <View className="w-[311px] gap-xl">
          <Outcomes />
          <Merged count={90} step={1} scale={4200} />
          <Visits seriesCount={2} count={11} layout="grouped" />
          <Visits seriesCount={3} count={30} layout="grouped" />
          <Visits seriesCount={2} count={52} layout="grouped" />
          <Surveys withValues />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Narrower still, and wide">
        <View className="gap-xl">
          <View className="w-[200px]">
            <Merged count={14} />
          </View>
          <Merged count={52} />
        </View>
      </Story.Section>

      <Story.Section title="Outside a surface, in a flat one and in an accented one">
        <View className="max-w-[480px] gap-l">
          <Merged count={14} className="h-[140px]" />
          <Box className="surface-flat">
            <Merged count={14} className="h-[140px]" />
          </Box>
          <Box accent="info" className="surface">
            <Merged count={14} className="h-[140px]" />
          </Box>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Loading, then refreshing">
        <View className="max-w-[480px] gap-xl">
          <View
            role="status"
            aria-label="Loading the pull requests"
            className="skeleton h-[220px]"
          />
          <View aria-busy className="opacity-60">
            <Merged count={14} />
          </View>
        </View>
      </Story.Section>
    </Story>
  ),
};

function marksOf(element: HTMLElement): HTMLElement[] {
  return [...element.querySelectorAll<HTMLElement>(".keep-color")];
}

/** What stands on the axis in a bar or a group: a stack, or a zero. */
function heightsOf(cell: HTMLElement): number[] {
  // Before the hidden text.
  return [...cell.lastElementChild!.previousElementSibling!.children].map(
    (mark) => mark.getBoundingClientRect().height,
  );
}

/** The texts under the plot that are shown. */
function axisLabelsOf(grid: HTMLElement): HTMLElement[] {
  const plotColumn = grid.parentElement!.parentElement!;
  return [
    ...plotColumn.lastElementChild!.querySelectorAll<HTMLElement>(
      ".flex-row > *",
    ),
  ].filter((label) => label.getClientRects().length > 0);
}

async function expectLabelsApart(grid: HTMLElement): Promise<void> {
  const plot = grid.getBoundingClientRect();
  let previousRight = Number.NEGATIVE_INFINITY;
  const labels = axisLabelsOf(grid);
  await expect(labels.length).toBeGreaterThan(0);
  for (const label of labels) {
    const { left, right } = label.getBoundingClientRect();
    await expect(left).toBeGreaterThan(previousRight);
    // Half a pixel for the rounding of the browser.
    await expect(left).toBeGreaterThanOrEqual(plot.left - 0.5);
    await expect(right).toBeLessThanOrEqual(plot.right + 0.5);
    previousRight = right;
  }
}

interface PlotWidthProps {
  /** Of the plot: the one of the chart less its axis, 24px here. */
  width: number;
}

/** The shapes whose labels are the hardest to place, in a plot of one width. */
function LabelShapes({ width }: PlotWidthProps): ReactNode {
  return (
    <View style={{ width: width + 24 }}>
      <Merged count={14} aria-label={`14 weeks in ${width}px`} />
      <Merged count={52} aria-label={`52 weeks in ${width}px`} />
      <Merged count={90} step={1} aria-label={`90 days in ${width}px`} />
      <Surveys aria-label={`9 years in ${width}px`} />
    </View>
  );
}

export const BarChartTestsStory: ThisStory = {
  name: "BarChart Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Heights">
        <View className="w-[480px]">
          <Quarters
            aria-label="Side by side"
            ticks={[0, 500, 1000]}
            values={[
              [1000, 500],
              [250, 0],
              [750, null],
              [2, 1],
            ]}
          />
          <Quarters
            aria-label="Stacked"
            layout="stacked"
            ticks={[0, 500, 1000]}
            values={[
              [600, 200],
              [0, 0],
              [300, null],
              [null, null],
              [1, 1],
            ]}
          />
          <Quarters aria-label="No bars" values={[]} />
        </View>
      </Story.Section>
      <Story.Section title="Places">
        <View className="w-[480px]">
          <Merged count={5} aria-label="5 weeks" />
          <Surveys withValues aria-label="Uneven years" />
          <View className="w-[260px]">
            <Surveys withValues aria-label="Narrow with values" />
          </View>
          <Merged
            count={10}
            scale={9}
            aria-label="With a limit"
            referenceLines={[{ value: 12, label: "Limit 12", from: "5" }]}
          />
        </View>
      </Story.Section>
      <Story.Section title="Labels">
        <LabelShapes width={160} />
        <LabelShapes width={180} />
        <LabelShapes width={210} />
        <LabelShapes width={280} />
        <LabelShapes width={360} />
        <LabelShapes width={520} />
      </Story.Section>
      <Story.Section title="Layout classes">
        <View className="w-[480px] items-center">
          <Merged count={5} aria-label="In a centered parent" />
        </View>
        <View className="w-[480px] flex-row gap-m">
          <View className="flex-1">
            <Merged count={5} aria-label="In a row" className="h-[120px]" />
          </View>
          <View className="size-[32px] bg-lowered" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const gridOf = (name: string): HTMLElement =>
      canvas.getByRole("grid", { name });
    const cellsOf = (name: string): HTMLElement[] =>
      within(gridOf(name)).getAllByRole("gridcell");

    await step("bars stand at the height of their value", async () => {
      const plotHeight = gridOf("Side by side").getBoundingClientRect().height;
      const shares = cellsOf("Side by side").map((cell) =>
        heightsOf(cell).map((height) =>
          Number((height / plotHeight).toFixed(2)),
        ),
      );
      await expect(shares.slice(0, 1)).toEqual([[1, 0.5]]);
      await expect(shares[1]![0]).toBe(0.25);
      // A zero has its thin mark, a value not known has nothing.
      const [, , missing, tiny] = cellsOf("Side by side");
      await expect(heightsOf(cellsOf("Side by side")[1]!)[1]).toBe(2);
      await expect(marksOf(cellsOf("Side by side")[1]!)).toHaveLength(2);
      await expect(heightsOf(missing!)[1]).toBe(0);
      await expect(marksOf(missing!)).toHaveLength(1);
      await expect(heightsOf(tiny!)).toEqual([2, 2]);
    });

    await step("a stack holds its parts, the first at the bottom", async () => {
      const [full, zero, partial, missing, tiny] = cellsOf("Stacked");
      const plotHeight = gridOf("Stacked").getBoundingClientRect().height;
      await expect(heightsOf(full!)[0]! / plotHeight).toBeCloseTo(0.8, 2);
      const [web, store] = marksOf(full!).map((mark) =>
        mark.getBoundingClientRect(),
      );
      await expect(web!.top).toBeCloseTo(store!.bottom + 2, 0);
      await expect(web!.height / store!.height).toBeCloseTo(3, 1);
      await expect(heightsOf(zero!)).toEqual([2]);
      await expect(marksOf(partial!)).toHaveLength(1);
      await expect(marksOf(missing!)).toHaveLength(0);
      // As high as its total says, whatever the number of its parts.
      await expect(heightsOf(tiny!)).toEqual([2]);
    });

    await step("a chart without bars has an axis and no grid", async () => {
      await expect(canvas.queryByRole("grid", { name: "No bars" })).toBeNull();
    });

    await step("bars stand at the scale of their positions", async () => {
      const centers = cellsOf("Uneven years").map((cell) => {
        const { left, width } = cell.getBoundingClientRect();
        return left + width / 2;
      });
      const pixelsPerYear = (centers.at(-1)! - centers[0]!) / (2025 - 1971);
      await expect(centers[1]! - centers[0]!).toBeCloseTo(8 * pixelsPerYear, 0);
      await expect(centers[7]! - centers[6]!).toBeCloseTo(5 * pixelsPerYear, 0);
    });

    await step("a label is under its bar", async () => {
      const cells = cellsOf("5 weeks");
      const labels = axisLabelsOf(gridOf("5 weeks"));
      await expect(labels).toHaveLength(5);
      for (const [index, label] of labels.entries()) {
        const text = label.getBoundingClientRect();
        const cell = cells[index]!.getBoundingClientRect();
        await expect(text.left + text.width / 2).toBeCloseTo(
          cell.left + cell.width / 2,
          0,
        );
      }
    });

    await step("the value of a bar is not written on another", async () => {
      for (const name of ["Uneven years", "Narrow with values"]) {
        const plot = gridOf(name).parentElement!;
        const text = within(plot)
          .getAllByText("8,420")
          .find((element) => element.getClientRects().length > 0)!
          .getBoundingClientRect();
        for (const mark of marksOf(plot)) {
          const { left, right, top } = mark.getBoundingClientRect();
          const isCrossed = left < text.right && right > text.left;
          if (isCrossed) await expect(top).toBeGreaterThanOrEqual(text.bottom);
        }
      }
    });

    await step("the axis reaches the reference line", async () => {
      // 9 at most, and a limit at 12.
      const chart =
        gridOf("With a limit").parentElement!.parentElement!.parentElement!;
      await expect(within(chart).getByText("15")).toBeVisible();
      await expect(canvas.getByText("Limit 12")).toBeVisible();
    });

    await step("labels never touch nor leave the plot", async () => {
      const grids = canvas
        .getAllByRole("grid")
        .filter((grid) => /in \d+px$/.test(grid.ariaLabel ?? ""));
      await expect(grids).toHaveLength(24);
      for (const grid of grids) await expectLabelsApart(grid);
      const root = document.documentElement;
      root.style.fontSize = "24px";
      try {
        // 160px then hold what 107px do: under what a chart needs.
        for (const grid of grids) {
          if (grid.getBoundingClientRect().width >= 240) {
            await expectLabelsApart(grid);
          }
        }
      } finally {
        root.style.fontSize = "";
      }
    });

    await step("the chart takes the size its parent gives", async () => {
      await expect(
        gridOf("In a centered parent").getBoundingClientRect().width,
      ).toBeGreaterThan(400);
      const row = gridOf("In a row").getBoundingClientRect();
      await expect(row.width).toBeGreaterThan(380);
      await expect(row.width).toBeLessThan(432);
      await expect(row.height).toBeLessThan(120);
    });
  },
};

function queryPanel(): HTMLElement | null {
  return screen.queryByRole("tooltip", { hidden: true });
}

async function expectPanel(text: string): Promise<void> {
  await waitFor(() => expect(queryPanel()).toHaveTextContent(text));
  await expect(screen.getAllByRole("tooltip", { hidden: true })).toHaveLength(
    1,
  );
}

interface Coordinates {
  clientX: number;
  clientY: number;
}

function centerOf(element: HTMLElement): Coordinates {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { clientX: left + width / 2, clientY: top + height / 2 };
}

/** A few weeks, then those before and after them. */
function ChangingWeeks(): ReactNode {
  const [firstWeek, setFirstWeek] = useState(2);
  return (
    <>
      <BarChart
        aria-label="Four weeks"
        series={[
          { key: "merged", label: "Merged", colorClassName: "bg-mark-brand" },
        ]}
        bars={Array.from({ length: 4 }, (_, index) => {
          const week = firstWeek + index;
          const merged = week === 4 ? null : week * 2;
          return {
            key: String(week),
            label: formatDay(week * 7),
            values: { merged },
            description:
              merged === null
                ? `Not counted, week ${week}`
                : `${merged} merged, week ${week}`,
          };
        })}
        formatTick={formatCount}
      />
      <Button
        text="Previous weeks"
        onPress={() => {
          setFirstWeek(0);
        }}
      />
    </>
  );
}

export const BarChartReadingTestsStory: ThisStory = {
  name: "BarChart Reading Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Reading">
        <View className="w-[480px] pt-[60px]">
          <ChangingWeeks />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole("grid", { name: "Four weeks" });
    const getBar = (name: string): HTMLElement =>
      within(grid).getByRole("gridcell", { name });
    const isMarked = (bar: HTMLElement): boolean =>
      getComputedStyle(bar.firstElementChild!).backgroundColor !==
      "rgba(0, 0, 0, 0)";
    const second = getBar("4 merged, week 2");
    const third = getBar("6 merged, week 3");
    const missing = getBar("Not counted, week 4");
    const last = getBar("10 merged, week 5");

    await step("the keyboard starts on the last bar", async () => {
      await userEvent.tab();
      await expect(last).toHaveFocus();
      await expectPanel("10 merged, week 5");
      await expect(getComputedStyle(last).outlineWidth).toBe("2px");
      await expect(isMarked(last)).toBe(true);
      await expect(isMarked(missing)).toBe(false);
    });

    await step("a missing bar is read, and stands out", async () => {
      await userEvent.keyboard("{ArrowLeft}");
      await expect(missing).toHaveFocus();
      await expectPanel("Not counted, week 4");
      await expect(isMarked(missing)).toBe(true);
      await expect(isMarked(last)).toBe(false);
      await userEvent.keyboard("{Home}");
      await expect(second).toHaveFocus();
      await userEvent.keyboard("{ArrowRight}");
      await expect(third).toHaveFocus();
    });

    await step("the pointer reads a bar from anywhere over it", async () => {
      const { clientX } = centerOf(second);
      await userEvent.pointer({
        target: grid,
        coords: { clientX, clientY: grid.getBoundingClientRect().top + 2 },
      });
      await expectPanel("4 merged, week 2");
      await userEvent.unhover(grid);
      await expectPanel("6 merged, week 3");
    });

    await step("a finger reads the bar it taps", async () => {
      const coordinates = { pointerType: "touch", ...centerOf(missing) };
      await fireEvent.pointerDown(missing, coordinates);
      await fireEvent.pointerUp(missing, coordinates);
      await expectPanel("Not counted, week 4");
    });

    await step("the bar read is kept when the data changes", async () => {
      third.focus();
      canvas.getByRole("button", { name: "Previous weeks" }).click();
      await waitFor(() =>
        expect(within(grid).getAllByRole("gridcell").at(-1)).toBe(third),
      );
      await expect(third).toHaveAttribute("tabindex", "0");
      finishAnimations();
      await expect(heightsOf(third)[0]).toBeCloseTo(
        grid.getBoundingClientRect().height,
        0,
      );
    });
  },
};

/** Ends with the panel open, so it is snapshotted. */
export const BarChartReadingStory: ThisStory = {
  name: "BarChart Reading",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <View className="p-l pt-[120px]">
      <Box className="surface max-w-[520px]">
        <Outcomes />
      </Box>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getAllByRole("gridcell")[8]!;
    await userEvent.pointer({ target: bar, coords: centerOf(bar) });
    await expectPanel("week of Nov 2");
  },
};
