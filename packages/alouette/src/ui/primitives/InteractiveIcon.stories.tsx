import { expect, fn, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  StarDuotoneIcon,
  StarFillIcon,
  StarRegularIcon,
} from "alouette-icons/phosphor-icons/Star";
import type { ReactNode } from "react";
import { PressableBox } from "../actions/PressableBox";
import { Story } from "../story-components/Story";
import { InteractiveIcon, type InteractiveIconProps } from "./InteractiveIcon";
import { Text } from "./Text";
import { View } from "./View";

type ThisStory = StoryObj<typeof InteractiveIcon>;

export default {
  title: "alouette/Primitives/InteractiveIcon",
  component: InteractiveIcon,
  parameters: {
    componentSubtitle:
      "An icon that swaps to its active glyph while the pressable around it is hovered, focused or pressed",
    docs: {
      description: {
        component: `### Usage
The enclosing pressable carries the \`group\` class — \`PressableBox\` and \`SegmentedItem\` do. The swap is CSS, two stacked glyphs cross-fading, so the row never re-renders on hover.

~~~tsx
<PressableBox aria-label="Favorite" onPress={toggle}>
  <InteractiveIcon icon={<StarRegularIcon />} activeIcon={<StarDuotoneIcon />} />
</PressableBox>
~~~

- \`active\` keeps \`activeIcon\` at rest: the current page, a pressed toggle
- \`activeAccent\` tints \`activeIcon\` with an accent, so it changes color as well as weight
- \`disabled\` never swaps: a disabled control gives no affordance
- Without \`activeIcon\` it is a plain \`Icon\``,
      },
    },
  },
} satisfies Meta<typeof InteractiveIcon>;

interface IconInPressableProps extends InteractiveIconProps {
  label: string;
}

function IconInPressable({
  label,
  disabled,
  ...iconProps
}: IconInPressableProps): ReactNode {
  return (
    <View className="flex-row items-center gap-xs">
      <PressableBox
        variant="soft"
        aria-label={label}
        disabled={disabled}
        className="rounded-full p-xs"
        onPress={fn()}
      >
        <InteractiveIcon disabled={disabled} {...iconProps} />
      </PressableBox>
      <Text className="text-sm text-muted">{label}</Text>
    </View>
  );
}

export const InteractiveIconPreviewStory: ThisStory = {
  name: "InteractiveIcon Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    icon: <StarRegularIcon />,
    activeIcon: <StarDuotoneIcon />,
  },
  render: (args) => <IconInPressable label="Favorite" {...args} />,
};

export const InteractiveIconVariantsStory: ThisStory = {
  name: "InteractiveIcon Variants",
  render: () => (
    <Story>
      <Story.Section title="Rest: swaps on hover, focus and press">
        <IconInPressable
          label="Favorite"
          icon={<StarRegularIcon />}
          activeIcon={<StarDuotoneIcon />}
        />
      </Story.Section>
      <Story.Section title="Active">
        <IconInPressable
          active
          label="Favorited"
          icon={<StarRegularIcon />}
          activeIcon={<StarFillIcon />}
        />
      </Story.Section>
      <Story.Section title="Active accent">
        <IconInPressable
          active
          activeAccent="warning"
          label="Starred"
          icon={<StarRegularIcon />}
          activeIcon={<StarFillIcon />}
        />
        <IconInPressable
          activeAccent="warning"
          label="Star on hover"
          icon={<StarRegularIcon />}
          activeIcon={<StarFillIcon />}
        />
      </Story.Section>
      <Story.Section title="Disabled">
        <IconInPressable
          disabled
          label="Unavailable"
          icon={<StarRegularIcon />}
          activeIcon={<StarDuotoneIcon />}
        />
      </Story.Section>
      <Story.Section title="Without activeIcon">
        <IconInPressable label="Plain" icon={<StarRegularIcon />} />
      </Story.Section>
      <Story.Section title="Sizes and tint">
        <IconInPressable
          label="16, muted"
          size={16}
          className="text-muted"
          icon={<StarRegularIcon />}
          activeIcon={<StarDuotoneIcon />}
        />
        <IconInPressable
          label="24"
          size={24}
          icon={<StarRegularIcon />}
          activeIcon={<StarDuotoneIcon />}
        />
      </Story.Section>
    </Story>
  ),
};

// The wrapper carrying the opacity of each glyph: the resting one first.
function glyphLayers(pressable: HTMLElement): HTMLElement[] {
  return [...pressable.querySelectorAll("svg")].map((svg) => {
    if (!svg.parentElement) throw new Error("expected a glyph layer");
    return svg.parentElement;
  });
}

export const InteractiveIconTestsStory: ThisStory = {
  name: "InteractiveIcon Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="States">
        <View className="gap-xs">
          <IconInPressable
            label="Favorite"
            icon={<StarRegularIcon />}
            activeIcon={<StarDuotoneIcon />}
          />
          <IconInPressable
            active
            label="Favorited"
            icon={<StarRegularIcon />}
            activeIcon={<StarFillIcon />}
          />
          <IconInPressable
            disabled
            label="Unavailable"
            icon={<StarRegularIcon />}
            activeIcon={<StarDuotoneIcon />}
          />
          <IconInPressable label="Plain" icon={<StarRegularIcon />} />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // At rest the resting glyph shows, the active one is stacked, hidden.
    const favorite = canvas.getByRole("button", { name: "Favorite" });
    const [rest, active] = glyphLayers(favorite);
    if (!rest || !active) throw new Error("expected two stacked glyphs");
    await expect(getComputedStyle(rest).opacity).toBe("1");
    await expect(getComputedStyle(active).opacity).toBe("0");

    // The keyboard focus of the pressable swaps them (a programmatic focus
    // counts as keyboard input for `:focus-visible`).
    favorite.focus();
    await waitFor(() => expect(getComputedStyle(active).opacity).toBe("1"));
    await waitFor(() => expect(getComputedStyle(rest).opacity).toBe("0"));

    // `active` keeps the active glyph at rest.
    const [favoritedRest, favoritedActive] = glyphLayers(
      canvas.getByRole("button", { name: "Favorited" }),
    );
    if (!favoritedRest || !favoritedActive) {
      throw new Error("expected two stacked glyphs");
    }
    await expect(getComputedStyle(favoritedRest).opacity).toBe("0");
    await expect(getComputedStyle(favoritedActive).opacity).toBe("1");

    // Disabled, or without an activeIcon, there is one glyph and no swap.
    await expect(
      glyphLayers(canvas.getByRole("button", { name: "Unavailable" })),
    ).toHaveLength(1);
    await expect(
      glyphLayers(canvas.getByRole("button", { name: "Plain" })),
    ).toHaveLength(1);
  },
};
