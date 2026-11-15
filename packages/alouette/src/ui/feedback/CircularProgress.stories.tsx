import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { View } from "../primitives/View";
import { IndeterminateToggleDemo } from "../story-components/IndeterminateToggleDemo";
import { Story } from "../story-components/Story";
import {
  CircularProgress,
  IndeterminateCircularProgress,
} from "./CircularProgress";

type ThisStory = StoryObj<typeof CircularProgress>;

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
          <IndeterminateCircularProgress loading size="xs" />
          <IndeterminateCircularProgress loading size="sm" />
          <IndeterminateCircularProgress loading size="md" />
          <IndeterminateCircularProgress loading size="lg" />
        </View>
      </Story.Section>

      <Story.Section title="Indeterminate, toggled">
        <IndeterminateToggleDemo boxClassName="relative h-80 w-80 overflow-hidden rounded-sm bg-lowered flex-center">
          {(loading) => <IndeterminateCircularProgress loading={loading} />}
        </IndeterminateToggleDemo>
      </Story.Section>
    </Story>
  ),
};

function findSpinningAncestor(element: Element, frame: Element): Element {
  let current: Element | null = element;
  while (current && current !== frame) {
    if (getComputedStyle(current).animationName === "spin") return current;
    current = current.parentElement;
  }
  throw new Error("Expected the arc to sit in a spinning wrapper");
}

export const IndeterminateCircularProgressArcStory: ThisStory = {
  name: "IndeterminateCircularProgress Arc",
  parameters: { layout: "padded" },
  render: () => (
    <View className="flex-row items-center gap-m">
      <IndeterminateCircularProgress loading />
      <IndeterminateCircularProgress loading={false} />
    </View>
  ),
  play: async ({ canvasElement }) => {
    const [, loadingFillSvg, , idleFillSvg] =
      canvasElement.querySelectorAll("svg");
    if (!loadingFillSvg || !idleFillSvg) {
      throw new Error("Expected a track and a fill svg per ring");
    }

    // A quarter arc, never a ring that looks about to complete.
    const circle = loadingFillSvg.querySelector("circle");
    if (!circle) throw new Error("Expected the fill circle");
    const dashArray = Number(circle.getAttribute("stroke-dasharray"));
    const dashOffset = Number(circle.getAttribute("stroke-dashoffset"));
    await expect(1 - dashOffset / dashArray).toBeCloseTo(0.25);

    // It turns while loading.
    const spinner = findSpinningAncestor(loadingFillSvg, canvasElement);
    await expect(getComputedStyle(spinner).animationIterationCount).toBe(
      "infinite",
    );

    // At rest it is invisible and runs no animation.
    const idleOpacities: string[] = [];
    let idleAncestor: Element | null = idleFillSvg;
    while (idleAncestor && idleAncestor !== canvasElement) {
      const style = getComputedStyle(idleAncestor);
      await expect(style.animationName).toBe("none");
      idleOpacities.push(style.opacity);
      idleAncestor = idleAncestor.parentElement;
    }
    await expect(idleOpacities).toContain("0");
  },
};
