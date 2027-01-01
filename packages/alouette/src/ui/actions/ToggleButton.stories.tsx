import { expect, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  StarFillIcon,
  StarRegularIcon,
} from "alouette-icons/phosphor-icons/Star";
import { type ReactNode, useState } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { DensityScope } from "../containers/DensityScope";
import { View } from "../primitives/View";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { ToggleButton, type ToggleButtonProps } from "./ToggleButton";

type ThisStory = StoryObj<typeof ToggleButton>;

export default {
  title: "alouette/Actions/ToggleButton",
  component: ToggleButton,
  parameters: {
    componentSubtitle: "A button that stays pressed: a reaction, a favorite",
    docs: {
      description: {
        component: `### Material
Every state wears the \`tonal\` material: neutral released, accented pressed. The toggle never gains or loses a ground or a shadow, only its tint, and a pressed toggle keeps its \`activeIcon\` (the fill twin of the glyph), so the state is not told by color alone.

### Accessibility
Web: a \`button\` with \`aria-pressed\`. Native: a \`togglebutton\` with the \`checked\` state, react-native having no pressed state.

### Usage
~~~tsx
<ToggleButton
  text="Favorite"
  icon={<StarRegularIcon />}
  activeIcon={<StarFillIcon />}
  pressed={favorite}
  onPressedChange={setFavorite}
/>

{/* a reaction: name it, an emoji is no label */}
<ToggleButton size="sm" text="❤️" count={4} aria-label="Like, 4" />
~~~

A setting named by its text ("Show archived") is a \`CheckboxButton\`, and a filter that opens a choice a \`FilterMenuChip\`.`,
      },
    },
  },
} satisfies Meta<typeof ToggleButton>;

export const ToggleButtonPreviewStory: ThisStory = {
  name: "ToggleButton Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { text: "Favorite", defaultPressed: false },
  render: (args) => (
    <ToggleButton
      {...args}
      icon={<StarRegularIcon />}
      activeIcon={<StarFillIcon />}
    />
  ),
};

interface FavoriteToggleProps {
  pressed: boolean;
  accent?: Accent;
  size?: ToggleButtonProps["size"];
  forceStyle?: ToggleButtonProps["forceStyle"];
  disabled?: boolean;
}

function FavoriteToggle({
  pressed,
  accent,
  size,
  forceStyle,
  disabled,
}: FavoriteToggleProps): ReactNode {
  return (
    <ToggleButton
      pressed={pressed}
      accent={accent}
      size={size}
      forceStyle={forceStyle}
      disabled={disabled}
      text="Favorite"
      icon={<StarRegularIcon />}
      activeIcon={<StarFillIcon />}
      onPressedChange={fn()}
    />
  );
}

interface StatesRowProps {
  accent?: Accent;
}

function StatesRow({ accent }: StatesRowProps): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      {([undefined, "hover", "focus", "press", "disabled"] as const).map(
        (state) => (
          <StoryGrid.Col key={state ?? "default"} title={stateTitle(state)}>
            <View className="gap-xs p-xxs">
              <FavoriteToggle
                pressed={false}
                accent={accent}
                disabled={state === "disabled"}
                forceStyle={state === "disabled" ? undefined : state}
              />
              <FavoriteToggle
                pressed
                accent={accent}
                disabled={state === "disabled"}
                forceStyle={state === "disabled" ? undefined : state}
              />
            </View>
          </StoryGrid.Col>
        ),
      )}
    </StoryGrid.Row>
  );
}

function SizesRow(): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      {(["sm", "md", "lg"] as const).map((size) => (
        <StoryGrid.Col key={size} title={size}>
          <View className="gap-xs">
            <FavoriteToggle pressed={false} size={size} />
            <FavoriteToggle pressed size={size} />
          </View>
        </StoryGrid.Col>
      ))}
    </StoryGrid.Row>
  );
}

interface ReactionProps {
  emoji: string;
  name: string;
  othersCount: number;
  defaultPressed?: boolean;
}

function Reaction({
  emoji,
  name,
  othersCount,
  defaultPressed = false,
}: ReactionProps): ReactNode {
  const [pressed, setPressed] = useState(defaultPressed);
  const count = othersCount + (pressed ? 1 : 0);
  return (
    <ToggleButton
      pressed={pressed}
      size="sm"
      text={emoji}
      count={count}
      aria-label={`${name}, ${count}`}
      onPressedChange={setPressed}
    />
  );
}

function ReactionsRow(): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-xs">
      <Reaction defaultPressed emoji="❤️" name="Like" othersCount={3} />
      <Reaction emoji="🎉" name="Hooray" othersCount={12} />
      <Reaction emoji="👀" name="Eyes" othersCount={1} />
    </View>
  );
}

export const ToggleButtonVariantsStory: ThisStory = {
  name: "ToggleButton Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="States">
        <StatesRow />
      </Story.Section>

      <Story.Section withSurface title="Accents (pressed)">
        {accentsWithoutNeutral.map((accent) => (
          <Story.SubSection key={accent} title={accent}>
            <StatesRow accent={accent} />
          </Story.SubSection>
        ))}
      </Story.Section>

      <Story.Section withSurface title="Sizes">
        <Story.SubSection title="comfortable density">
          <SizesRow />
        </Story.SubSection>
        <Story.SubSection title="compact density">
          <DensityScope density="compact">
            <SizesRow />
          </DensityScope>
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Reactions with a count">
        <ReactionsRow />
      </Story.Section>

      <Story.Section withSurface title="Text only">
        <View className="flex-row flex-wrap gap-xs">
          <ToggleButton size="sm" text="Unread" />
          <ToggleButton defaultPressed size="sm" text="Mentions" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Long label">
        <View className="w-[320px]">
          <ToggleButton
            text="Notify me when someone replies to this conversation"
            icon={<StarRegularIcon />}
            activeIcon={<StarFillIcon />}
          />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Disabled with a reason">
        <View className="flex-row">
          <ToggleButton
            text="Favorite"
            icon={<StarRegularIcon />}
            disabledReason="Sign in to keep favorites"
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

export const ToggleButtonPressedStateStory: ThisStory = {
  name: "ToggleButton Pressed State",
  args: { onPressedChange: fn() },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section withSurface title="Uncontrolled">
        <ToggleButton
          text="Favorite"
          icon={<StarRegularIcon />}
          activeIcon={<StarFillIcon />}
          onPressedChange={args.onPressedChange}
        />
      </Story.Section>
      <Story.Section withSurface title="Count">
        <ReactionsRow />
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const favorite = canvas.getByRole("button", { name: "Favorite" });

    await expect(favorite).toHaveAttribute("aria-pressed", "false");
    // aria-checked is the native state; on a web button it is invalid ARIA.
    await expect(favorite).not.toHaveAttribute("aria-checked");

    await userEvent.click(favorite);
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
    await expect(args.onPressedChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(favorite);
    await expect(favorite).toHaveAttribute("aria-pressed", "false");
    await expect(args.onPressedChange).toHaveBeenLastCalledWith(false);

    const like = canvas.getByRole("button", { name: "Like, 4" });
    await expect(like).toHaveAttribute("aria-pressed", "true");
    await expect(like).toHaveTextContent("4");
  },
};

export const ToggleButtonDisabledReasonStory: ThisStory = {
  name: "ToggleButton Disabled Reason",
  args: { onPressedChange: fn() },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section withSurface title="Disabled with a reason">
        <ToggleButton
          text="Favorite"
          icon={<StarRegularIcon />}
          disabledReason="Sign in to keep favorites"
          onPressedChange={args.onPressedChange}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const favorite = canvas.getByRole("button", { name: "Favorite" });

    await expect(favorite).toHaveAccessibleDescription(
      "Sign in to keep favorites",
    );
    await userEvent.click(favorite, { pointerEventsCheck: 0 });
    await expect(favorite).toHaveAttribute("aria-pressed", "false");
    await expect(args.onPressedChange).not.toHaveBeenCalled();
  },
};

export const ToggleButtonCountMotionStory: ThisStory = {
  name: "ToggleButton Count Motion",
  parameters: { reviewtools: { modes: ["light", "dark"] }, layout: "padded" },
  render: () => <ReactionsRow />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const countAnimation = (digits: string): string =>
      getComputedStyle(canvas.getByText(digits)).animationName;

    // Counts there from the start stand still.
    await expect(countAnimation("12")).toBe("none");

    const hooray = canvas.getByRole("button", { name: "Hooray, 12" });
    await userEvent.click(hooray);
    await expect(countAnimation("13")).toBe("count-up");
    await expect(hooray).toHaveFocus();

    await userEvent.click(hooray);
    await expect(countAnimation("12")).toBe("count-down");
    await expect(countAnimation("4")).toBe("none");
  },
};
