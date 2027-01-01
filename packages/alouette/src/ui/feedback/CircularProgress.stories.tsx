import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { IndeterminateToggleDemo } from "../story-components/IndeterminateToggleDemo";
import { Story } from "../story-components/Story";
import {
  CircularProgress,
  IndeterminateCircularProgress,
} from "./CircularProgress";

type ThisStory = StoryObj<typeof CircularProgress>;

interface ExpectedDurationDemoProps {
  expectedDurationMs: number;
}

function ExpectedDurationDemo({
  expectedDurationMs,
}: ExpectedDurationDemoProps): ReactNode {
  return (
    <View className="gap-xs">
      <Text className="font-mono text-xs text-muted">
        {`expectedDurationMs={${expectedDurationMs}}`}
      </Text>
      <IndeterminateToggleDemo
        boxClassName="relative h-[96px] w-[96px] overflow-hidden rounded-sm bg-lowered flex-center"
        render={(loading) => (
          <IndeterminateCircularProgress
            loading={loading}
            expectedDurationMs={expectedDurationMs}
          />
        )}
      />
    </View>
  );
}

export default {
  title: "alouette/Feedback/CircularProgress",
  component: CircularProgress,
  parameters: {
    componentSubtitle:
      "Inline ring that fills to a known completion percentage",
  },
  argTypes: {
    progress: {
      description: "Known completion percentage, 0-100",
      control: { type: "range", min: 0, max: 100 },
    },
    hidden: {
      description: "Hide the ring, e.g. once the operation completes",
      control: "boolean",
    },
    accent: {
      description: "Accent used for the ring's fill color",
      control: "select",
      options: ["brand", "danger", "info", "success", "warning"],
    },
    size: {
      description: "Diameter of the ring",
      control: "select",
      options: ["xs", "sm", "md", "lg"],
    },
  },
} satisfies Meta<typeof CircularProgress>;

export const CircularProgressPreviewStory: ThisStory = {
  name: "CircularProgress Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { progress: 60 },
  render: (args) => <CircularProgress {...args} />,
  play: async ({ canvasElement }) => {
    // Rings must resolve their text-* class through the brand accent scope,
    // not inherit body's hotpink lint marker. The expected values are
    // light_brand's --color-border-muted (#98D9F3) and --color-accent (#07556D).
    const [trackSvg, fillSvg] = canvasElement.querySelectorAll("svg");
    if (!trackSvg || !fillSvg) throw new Error("Expected track and fill svgs");
    await expect(getComputedStyle(trackSvg).color).toBe("rgb(152, 217, 243)");
    await expect(getComputedStyle(fillSvg).color).toBe("rgb(7, 85, 109)");
  },
};

export const CircularProgressVariantsStory: ThisStory = {
  name: "CircularProgress Variants",
  render: () => (
    <Story>
      <Story.Section title="Sizes">
        <View className="flex-row items-center gap-m">
          <CircularProgress progress={60} size="xs" />
          <CircularProgress progress={60} size="sm" />
          <CircularProgress progress={60} size="md" />
          <CircularProgress progress={60} size="lg" />
        </View>
      </Story.Section>

      <Story.Section title="Accents">
        <View className="flex-row items-center gap-m">
          <CircularProgress progress={30} />
          <CircularProgress progress={60} accent="danger" />
          <CircularProgress progress={90} accent="success" />
        </View>
      </Story.Section>

      <Story.Section title="Hidden">
        <CircularProgress hidden progress={60} />
      </Story.Section>

      <Story.Section title="Indeterminate">
        <View className="flex-row items-center gap-m">
          <IndeterminateCircularProgress
            loading
            expectedDurationMs={1000}
            size="xs"
          />
          <IndeterminateCircularProgress
            loading
            expectedDurationMs={1000}
            size="sm"
          />
          <IndeterminateCircularProgress
            loading
            expectedDurationMs={1000}
            size="md"
          />
          <IndeterminateCircularProgress
            loading
            expectedDurationMs={1000}
            size="lg"
          />
        </View>
      </Story.Section>

      <Story.Section title="Indeterminate, expected duration">
        <View className="flex-row flex-wrap gap-l">
          <ExpectedDurationDemo expectedDurationMs={100} />
          <ExpectedDurationDemo expectedDurationMs={1000} />
          <ExpectedDurationDemo expectedDurationMs={10_000} />
          <ExpectedDurationDemo expectedDurationMs={60_000} />
        </View>
      </Story.Section>
    </Story>
  ),
};

function fillRatioOf(fillSvg: Element): number {
  const circle = fillSvg.querySelector("circle");
  if (!circle) throw new Error("Expected the fill circle");
  const dashArray = Number(circle.getAttribute("stroke-dasharray"));
  const dashOffset = Number(circle.getAttribute("stroke-dashoffset"));
  return 1 - dashOffset / dashArray;
}

function ancestorStyles(
  element: Element,
  root: Element,
): CSSStyleDeclaration[] {
  const styles: CSSStyleDeclaration[] = [];
  let current: Element | null = element;
  while (current && current !== root) {
    styles.push(getComputedStyle(current));
    current = current.parentElement;
  }
  return styles;
}

export const IndeterminateCircularProgressLifecycleStory: ThisStory = {
  name: "IndeterminateCircularProgress Lifecycle",
  parameters: { reviewtools: { modes: ["light", "dark"] }, layout: "padded" },
  render: () => <ExpectedDurationDemo expectedDurationMs={500} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [, fillSvg] = canvasElement.querySelectorAll("svg");
    if (!fillSvg) throw new Error("Expected a track and a fill svg");
    const opacities = (): string[] =>
      ancestorStyles(fillSvg, canvasElement).map((style) => style.opacity);
    const animationNames = (): string[] =>
      ancestorStyles(fillSvg, canvasElement).map(
        (style) => style.animationName,
      );

    // Mounted at rest: invisible, no animation, nothing to complete.
    await expect(opacities()).toContain("0");
    await expect(animationNames().every((name) => name === "none")).toBe(true);

    // Loading: the fill creeps, then the segment crawls around the track once
    // it reaches its plateau, two thirds of the ring — never about to close.
    await userEvent.click(canvas.getByRole("button", { name: "Start" }));
    await waitFor(
      async () => {
        await expect(animationNames()).toContain("crawl");
      },
      { timeout: 3000 },
    );
    await expect(fillRatioOf(fillSvg)).toBeGreaterThan(0.6);
    await expect(fillRatioOf(fillSvg)).toBeLessThanOrEqual(2 / 3);

    // Done: the operation is over, so the fill closes into a full ring…
    await userEvent.click(canvas.getByRole("button", { name: "Stop" }));
    await expect(fillRatioOf(fillSvg)).toBeCloseTo(1);
    // …then fades out and stops crawling.
    await waitFor(
      async () => {
        await expect(opacities()).toContain("0");
        await expect(animationNames().every((name) => name === "none")).toBe(
          true,
        );
      },
      { timeout: 3000 },
    );
  },
};

export const IndeterminateCircularProgressCrawlStory: ThisStory = {
  name: "IndeterminateCircularProgress Crawl",
  parameters: { reviewtools: { modes: ["light", "dark"] }, layout: "padded" },
  render: () => (
    <View className="flex-row items-center gap-m">
      <IndeterminateCircularProgress loading expectedDurationMs={100} />
      <IndeterminateCircularProgress
        loading
        expectedDurationMs={100}
        size="lg"
      />
    </View>
  ),
  // Ends once both rings crawl at their plateau, for the snapshot.
  play: async ({ canvasElement }) => {
    const fillSvgs = [...canvasElement.querySelectorAll("svg")].filter(
      (_, index) => index % 2 === 1,
    );
    await waitFor(
      async () => {
        for (const fillSvg of fillSvgs) {
          await expect(
            ancestorStyles(fillSvg, canvasElement).map(
              (style) => style.animationName,
            ),
          ).toContain("crawl");
        }
      },
      { timeout: 3000 },
    );
  },
};

export const CircularProgressTestsStory: ThisStory = {
  name: "CircularProgress Tests",
  parameters: { chromatic: { disableSnapshot: true }, layout: "padded" },
  render: () => (
    <View className="flex-row items-center gap-m">
      <CircularProgress progress={66.6} aria-label="Uploading photo" />
      <CircularProgress progress={140} aria-label="Past the end" />
      <CircularProgress hidden progress={60} aria-label="Finished upload" />
      <IndeterminateCircularProgress
        loading
        expectedDurationMs={1000}
        aria-label="Syncing"
      />
      <IndeterminateCircularProgress
        aria-hidden
        loading
        expectedDurationMs={1000}
        aria-label="Busy button spinner"
      />
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const uploading = canvas.getByRole("progressbar", {
      name: "Uploading photo",
    });
    await expect(uploading).toHaveAttribute("aria-valuemin", "0");
    await expect(uploading).toHaveAttribute("aria-valuemax", "100");
    await expect(uploading).toHaveAttribute("aria-valuenow", "67");
    await expect(
      canvas.getByRole("progressbar", { name: "Past the end" }),
    ).toHaveAttribute("aria-valuenow", "100");

    // Faded out, or inside a control announcing its own busy state: hidden.
    await expect(
      canvas.queryByRole("progressbar", { name: "Finished upload" }),
    ).toBe(null);
    await expect(
      canvas.queryByRole("progressbar", { name: "Busy button spinner" }),
    ).toBe(null);

    // Indeterminate: no value, announced as busy.
    await expect(
      canvas.getByRole("progressbar", { name: "Syncing" }),
    ).not.toHaveAttribute("aria-valuenow");
  },
};
