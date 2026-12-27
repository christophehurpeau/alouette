import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { tv } from "../core/tv";
import { Button } from "../ui/actions/Button";
import { Text } from "../ui/primitives/Text";
import { View } from "../ui/primitives/View";
import { Story } from "../ui/story-components/Story";
import { StoryGrid } from "../ui/story-components/StoryGrid";

interface SpacingSwatchProps {
  name: string;
}

function SpacingSwatch({ name }: SpacingSwatchProps): ReactNode {
  return (
    <View className="gap-xxs">
      <View
        className="h-4 rounded-xs bg-border-muted"
        style={{ width: `var(--spacing-${name})` as `${number}%` }}
      />
      <Text className="text-xs text-muted">{name}</Text>
    </View>
  );
}

const radiuses = tv({
  base: "w-16 h-16 border-2 border-border-sharp bg-highlight",
  variants: {
    name: {
      xs: "rounded-xs",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
    },
  },
});

interface RadiusSwatchProps {
  name: "lg" | "md" | "sm" | "xs";
}

function RadiusSwatch({ name }: RadiusSwatchProps): ReactNode {
  return (
    <View className="gap-xxs items-center w-20">
      <View className={radiuses({ name })} />
      <Text className="text-xs text-muted">{name}</Text>
    </View>
  );
}

const shadows = tv({
  base: "w-16 h-16 rounded-sm bg-highlight",
  variants: {
    name: {
      s: "shadow-s",
      m: "shadow-m",
      l: "shadow-l",
      lowered: "shadow-lowered",
    },
  },
});

interface ShadowSwatchProps {
  name: "l" | "lowered" | "m" | "s";
}

function ShadowSwatch({ name }: ShadowSwatchProps): ReactNode {
  return (
    <View className="gap-xs items-center w-20">
      <View className={shadows({ name })} />
      <Text className="font-mono text-base text-muted">{name}</Text>
    </View>
  );
}

const motions = tv({
  slots: {
    track: "w-full max-w-[380px] rounded-full bg-lowered p-xxs",
    dot: "size-[24px] rounded-full bg-accent transition-transform",
  },
  variants: {
    easing: {
      standard: { dot: "ease-standard" },
      enter: { dot: "ease-enter" },
      exit: { dot: "ease-exit" },
    },
    duration: {
      fast: { dot: "duration-fast" },
      disclose: { dot: "duration-disclose" },
      fade: { dot: "duration-fade" },
      collapse: { dot: "duration-collapse" },
      slide: { dot: "duration-slide" },
    },
    moved: {
      true: { dot: "translate-x-[340px]" },
      false: { dot: "translate-x-0" },
    },
  },
});

interface MotionSwatchProps {
  name: string;
  easing: "enter" | "exit" | "standard";
  duration: "collapse" | "disclose" | "fade" | "fast" | "slide";
  moved: boolean;
}

function MotionSwatch({
  name,
  easing,
  duration,
  moved,
}: MotionSwatchProps): ReactNode {
  const styles = motions({ easing, duration, moved });
  return (
    <View className="gap-xxs">
      <Text className="font-mono text-xs text-muted">{name}</Text>
      <View className={styles.track()}>
        <View className={styles.dot()} />
      </View>
    </View>
  );
}

function EasingSwatches(): ReactNode {
  const [moved, setMoved] = useState(false);
  return (
    <View className="gap-sm">
      <MotionSwatch
        name="ease-standard"
        easing="standard"
        duration="slide"
        moved={moved}
      />
      <MotionSwatch
        name="ease-enter"
        easing="enter"
        duration="slide"
        moved={moved}
      />
      <MotionSwatch
        name="ease-exit"
        easing="exit"
        duration="slide"
        moved={moved}
      />
      <Button
        size="sm"
        className="self-start"
        text="Play easings"
        onPress={() => {
          setMoved((current) => !current);
        }}
      />
    </View>
  );
}

function DurationSwatches(): ReactNode {
  const [moved, setMoved] = useState(false);
  return (
    <View className="gap-sm">
      <MotionSwatch
        name="duration-fast"
        easing="standard"
        duration="fast"
        moved={moved}
      />
      <MotionSwatch
        name="duration-disclose"
        easing="standard"
        duration="disclose"
        moved={moved}
      />
      <MotionSwatch
        name="duration-fade"
        easing="standard"
        duration="fade"
        moved={moved}
      />
      <MotionSwatch
        name="duration-collapse"
        easing="standard"
        duration="collapse"
        moved={moved}
      />
      <MotionSwatch
        name="duration-slide"
        easing="standard"
        duration="slide"
        moved={moved}
      />
      <Button
        size="sm"
        className="self-start"
        text="Play durations"
        onPress={() => {
          setMoved((current) => !current);
        }}
      />
    </View>
  );
}

export default {
  title: "alouette/Config/Tokens",
  parameters: {
    chromatic: { disableSnapshot: true },
  },
} satisfies Meta;

export const Tokens: StoryObj = {
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Spacing">
        <StoryGrid.Row flexWrap>
          <SpacingSwatch name="xxs" />
          <SpacingSwatch name="xs" />
          <SpacingSwatch name="sm" />
          <SpacingSwatch name="m" />
          <SpacingSwatch name="l" />
          <SpacingSwatch name="xl" />
          <SpacingSwatch name="xxl" />
          <SpacingSwatch name="3xl" />
          <SpacingSwatch name="4xl" />
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Radius">
        <StoryGrid.Row flexWrap>
          <RadiusSwatch name="xs" />
          <RadiusSwatch name="sm" />
          <RadiusSwatch name="md" />
          <RadiusSwatch name="lg" />
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Shadows">
        <StoryGrid.Row flexWrap>
          <ShadowSwatch name="s" />
          <ShadowSwatch name="m" />
          <ShadowSwatch name="l" />
          <ShadowSwatch name="lowered" />
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Easings">
        <EasingSwatches />
      </Story.Section>

      <Story.Section title="Durations">
        <DurationSwatches />
      </Story.Section>
    </Story>
  ),
};
