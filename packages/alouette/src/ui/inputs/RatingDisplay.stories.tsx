import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { RatingDisplay } from "./RatingDisplay";

type ThisStory = StoryObj<typeof RatingDisplay>;

export default {
  title: "alouette/Inputs/RatingDisplay",
  component: RatingDisplay,
  parameters: {
    componentSubtitle:
      "Shows a score, halves included. Rating is the one that asks for it.",
  },
  argTypes: {
    value: { control: { type: "number", step: 0.1 } },
    max: { control: "number" },
    size: { control: "select", options: ["sm", "md"] },
    accent: {
      control: "select",
      options: [
        undefined,
        "brand",
        "danger",
        "info",
        "success",
        "warning",
        "neutral",
      ],
    },
  },
} satisfies Meta<typeof RatingDisplay>;

export const RatingDisplayPreviewStory: ThisStory = {
  name: "RatingDisplay Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { value: 4.5 },
  render: (args) => <RatingDisplay {...args} />,
};

interface PackageRowProps {
  name: string;
  score: number;
  reviewCount: number;
}

function PackageRow({ name, score, reviewCount }: PackageRowProps): ReactNode {
  return (
    <View className="flex-row items-center gap-xs">
      <Text numberOfLines={1} className="flex-1">
        {name}
      </Text>
      <RatingDisplay size="sm" value={score} />
      <Text className="w-[32px] text-right text-sm text-muted">
        {reviewCount}
      </Text>
    </View>
  );
}

export const RatingDisplayVariantsStory: ThisStory = {
  name: "RatingDisplay Variants",
  render: () => (
    <Story>
      <Story.Section title="Value">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="0">
            <RatingDisplay value={0} />
          </StoryGrid.Col>
          <StoryGrid.Col title="2.5">
            <RatingDisplay value={2.5} />
          </StoryGrid.Col>
          <StoryGrid.Col title="4.3">
            <RatingDisplay value={4.3} />
          </StoryGrid.Col>
          <StoryGrid.Col title="5">
            <RatingDisplay value={5} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Sizes">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="sm">
            <RatingDisplay size="sm" value={3.5} />
          </StoryGrid.Col>
          <StoryGrid.Col title="md">
            <RatingDisplay size="md" value={3.5} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Accents">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="warning">
            <RatingDisplay accent="warning" value={3.5} />
          </StoryGrid.Col>
          <StoryGrid.Col title="success">
            <RatingDisplay accent="success" value={3.5} />
          </StoryGrid.Col>
          <StoryGrid.Col title="neutral">
            <RatingDisplay accent="neutral" value={3.5} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Maximum">
        <RatingDisplay max={10} value={7.5} />
      </Story.Section>
      <Story.Section title="In list rows">
        <Box className="surface w-[320px] gap-sm">
          <PackageRow name="alouette" score={4.8} reviewCount={128} />
          <PackageRow name="alouette-editor" score={3.6} reviewCount={42} />
          <PackageRow
            name="octo-org/design-tokens-for-every-platform"
            score={2}
            reviewCount={107}
          />
        </Box>
      </Story.Section>
    </Story>
  ),
};

export const RatingDisplayTestsStory: ThisStory = {
  name: "RatingDisplay Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Names">
        <RatingDisplay value={4.5} />
        <RatingDisplay value={13 / 3} />
        <RatingDisplay value={3} aria-label="3 sur 5" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // One image with one name: neither a group of controls nor a Tab stop.
    const display = canvas.getByRole("img", { name: "4.5 out of 5" });
    await expect(canvas.queryByRole("radio")).not.toBeInTheDocument();
    await expect(display).not.toHaveAttribute("tabindex");

    // Five outlined or filled stars, and the half over the last one.
    await expect(display.querySelectorAll("svg")).toHaveLength(6);

    await expect(
      canvas.getByRole("img", { name: "4.3 out of 5" }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("img", { name: "3 sur 5" }),
    ).toBeInTheDocument();
  },
};
