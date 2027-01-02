import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HashRegularIcon } from "alouette-icons/phosphor-icons/Hash";
import type { ReactNode } from "react";
import type { Accent, AccentOrNeutral } from "../core/AlouetteConfig";
import { twMerge } from "../core/twMerge";
import { Button } from "../ui/actions/Button";
import { AccentScope } from "../ui/containers/AccentScope";
import { Box } from "../ui/containers/Box";
import { ScopedTheme } from "../ui/containers/ScopedTheme";
import { Avatar } from "../ui/data/Avatar";
import { Badge } from "../ui/data/Badge";
import { ScrollView } from "../ui/primitives/ScrollView";
import { Text } from "../ui/primitives/Text";
import { View } from "../ui/primitives/View";
import { PaletteScope } from "../ui/story-components/PaletteScope";
import { Story } from "../ui/story-components/Story";

function Badges(): ReactNode {
  return (
    <View className="gap-xs">
      <View className="flex-row flex-wrap gap-xs">
        <Badge accent="brand">brand</Badge>
        <Badge accent="brand-opposed">brand-opposed</Badge>
        <Badge accent="brand-near">brand-near</Badge>
        <Badge accent="brand-far">brand-far</Badge>
      </View>
      <View className="flex-row flex-wrap gap-xs">
        <Badge accent="brand" variant="outlined">
          brand
        </Badge>
        <Badge accent="brand-opposed" variant="outlined">
          brand-opposed
        </Badge>
        <Badge accent="brand-near" variant="outlined">
          brand-near
        </Badge>
        <Badge accent="brand-far" variant="outlined">
          brand-far
        </Badge>
      </View>
    </View>
  );
}

interface TagProps {
  accent: AccentOrNeutral;
  label: string;
}

function Tag({ accent, label }: TagProps): ReactNode {
  return (
    <Badge
      accent={accent}
      size="sm"
      variant="outlined"
      icon={<HashRegularIcon />}
    >
      {label}
    </Badge>
  );
}

function Tags(): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-xs">
      <Tag accent="brand" label="design" />
      <Tag accent="brand-opposed" label="research" />
      <Tag accent="brand-near" label="writing" />
      <Tag accent="brand-far" label="code" />
      <Tag accent="neutral" label="other" />
    </View>
  );
}

function Dot({ accent, label }: TagProps): ReactNode {
  return (
    <View className="flex-row items-center gap-xs">
      <Box
        accent={accent}
        className="keep-color size-[10px] rounded-full bg-mark"
      />
      <Text className="text-sm">{label}</Text>
    </View>
  );
}

function Dots(): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-x-m gap-y-xxs">
      <Dot accent="brand" label="Design" />
      <Dot accent="brand-opposed" label="Research" />
      <Dot accent="brand-near" label="Writing" />
      <Dot accent="brand-far" label="Code" />
      <Dot accent="neutral" label="Other" />
    </View>
  );
}

interface SampleCardProps {
  accent: Accent;
  title: string;
}

function SampleCard({ accent, title }: SampleCardProps): ReactNode {
  return (
    <Box
      accent={accent}
      className="surface surface-sm min-w-[170px] flex-1 flex-row items-center gap-sm"
    >
      <Avatar name={title} size="sm" />
      <View className="shrink">
        <Text className="font-heading-bold text-accent">{title}</Text>
        <Text className="text-sm text-muted">12 files</Text>
      </View>
    </Box>
  );
}

function Cards(): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-sm">
      <SampleCard accent="brand" title="Design" />
      <SampleCard accent="brand-opposed" title="Research" />
      <SampleCard accent="brand-near" title="Writing" />
      <SampleCard accent="brand-far" title="Code" />
    </View>
  );
}

interface PartProps {
  /** Its `bg-mark-*` and its share, as `flex-*`. */
  className: string;
}

function Part({ className }: PartProps): ReactNode {
  return <View className={twMerge("keep-color", className)} />;
}

function StackedBar(): ReactNode {
  return (
    <View
      aria-hidden
      className="h-[24px] flex-row gap-[2px] overflow-hidden rounded-[4px]"
    >
      <Part className="flex-[32] bg-mark-brand" />
      <Part className="flex-[24] bg-mark-brand-opposed" />
      <Part className="flex-[18] bg-mark-brand-near" />
      <Part className="flex-[14] bg-mark-brand-far" />
      <Part className="flex-[12] bg-mark-neutral" />
    </View>
  );
}

interface BarProps {
  /** Its `bg-mark-*` and its height. */
  className: string;
}

function Bar({ className }: BarProps): ReactNode {
  return (
    <View
      className={twMerge("keep-color w-[16px] rounded-t-[4px]", className)}
    />
  );
}

function GroupedBars(): ReactNode {
  return (
    <View aria-hidden className="h-[96px] flex-row items-end gap-l">
      <View className="h-full flex-row items-end gap-[2px]">
        <Bar className="h-[60%] bg-mark-brand" />
        <Bar className="h-[85%] bg-mark-brand-opposed" />
        <Bar className="h-[40%] bg-mark-brand-near" />
        <Bar className="h-[70%] bg-mark-brand-far" />
      </View>
      <View className="h-full flex-row items-end gap-[2px]">
        <Bar className="h-[75%] bg-mark-brand" />
        <Bar className="h-[55%] bg-mark-brand-opposed" />
        <Bar className="h-[65%] bg-mark-brand-near" />
        <Bar className="h-[50%] bg-mark-brand-far" />
      </View>
      <View className="h-full flex-row items-end gap-[2px]">
        <Bar className="h-full bg-mark-brand" />
        <Bar className="h-[45%] bg-mark-brand-opposed" />
        <Bar className="h-[80%] bg-mark-brand-near" />
        <Bar className="h-[35%] bg-mark-brand-far" />
      </View>
    </View>
  );
}

function StatesBar(): ReactNode {
  return (
    <View className="gap-sm">
      <View
        aria-hidden
        className="h-[24px] flex-row gap-[2px] overflow-hidden rounded-[4px]"
      >
        <Part className="flex-[44] bg-mark-success" />
        <Part className="flex-[16] bg-mark-warning" />
        <Part className="flex-[14] bg-mark-danger" />
        <Part className="flex-[14] bg-mark-info" />
        <Part className="flex-[12] bg-mark-neutral" />
      </View>
      <View className="flex-row flex-wrap gap-x-m gap-y-xxs">
        <Dot accent="success" label="Passed" />
        <Dot accent="warning" label="Flaky" />
        <Dot accent="danger" label="Failed" />
        <Dot accent="info" label="Running" />
        <Dot accent="neutral" label="Skipped" />
      </View>
    </View>
  );
}

interface BrandProps {
  mode: "dark" | "light";
  name: string;
  hue: number;
}

/** What an app with this brand gets. */
function Brand({ mode, name, hue }: BrandProps): ReactNode {
  return (
    <PaletteScope brandHue={hue}>
      <ScopedTheme theme={mode}>
        <View className="gap-sm">
          <Text className="font-heading-bold text-lg">
            {name} <Text className="text-sm text-muted">{`hue ${hue}`}</Text>
          </Text>
          <Badges />
          <StackedBar />
          <Dots />
          <Cards />
        </View>
      </ScopedTheme>
    </PaletteScope>
  );
}

function Brands({ mode }: Pick<BrandProps, "mode">): ReactNode {
  return (
    <ScopedTheme theme={mode}>
      <View className="gap-xl bg-screen p-l">
        <Brand mode={mode} name="Red" hue={20} />
        <Brand mode={mode} name="Ochre" hue={80} />
        <Brand mode={mode} name="Green" hue={145} />
        <Brand mode={mode} name="Cyan" hue={200} />
        <Brand mode={mode} name="Blue" hue={260} />
        <Brand mode={mode} name="Purple" hue={315} />
      </View>
    </ScopedTheme>
  );
}

export default {
  title: "alouette/Config/Brand relations",
  parameters: {
    componentSubtitle:
      "Accents that go with brand, whatever its hue: brand-near, brand-far and brand-opposed, and the mark of each",
  },
} satisfies Meta;

export const BrandRelationsVariantsStory: StoryObj = {
  name: "Brand Relations Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Badges">
        <Badges />
      </Story.Section>
      <Story.Section withSurface title="Tags and dots">
        <Tags />
        <Dots />
      </Story.Section>
      <Story.Section title="Cards">
        <Cards />
      </Story.Section>
      <Story.Section withSurface title="Buttons">
        <View className="flex-row flex-wrap gap-sm">
          <Button size="sm" accent="brand" text="brand" />
          <Button size="sm" accent="brand-opposed" text="brand-opposed" />
          <Button size="sm" accent="brand-near" text="brand-near" />
          <Button size="sm" accent="brand-far" text="brand-far" />
        </View>
      </Story.Section>
      <Story.Section withSurface title="Stacked and grouped bars">
        <StackedBar />
        <GroupedBars />
        <Dots />
      </Story.Section>
      <Story.Section withSurface title="States">
        <StatesBar />
      </Story.Section>
    </Story>
  ),
};

export const BrandRelationsAcrossBrandsStory: StoryObj = {
  name: "Brand Relations Across Brands",
  render: () => (
    <ScrollView>
      <Brands mode="light" />
      <Brands mode="dark" />
    </ScrollView>
  ),
};

interface ProbeProps {
  label: string;
  className: string;
}

function Probe({ label, className }: ProbeProps): ReactNode {
  return (
    <View
      aria-label={label}
      className={twMerge("keep-color size-[10px] rounded-full", className)}
    />
  );
}

export const BrandRelationsTestsStory: StoryObj = {
  name: "Brand Relations Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Marks">
        <Probe label="named" className="bg-mark-brand-opposed" />
        <AccentScope accent="brand-opposed">
          <Probe label="scoped" className="bg-mark" />
        </AccentScope>
        <AccentScope accent="danger">
          <Probe label="named in danger" className="bg-mark-brand-opposed" />
        </AccentScope>
        <Probe label="neutral" className="bg-mark" />
        <ScopedTheme theme="dark">
          <AccentScope accent="brand-opposed">
            <Probe label="scoped in dark" className="bg-mark" />
          </AccentScope>
        </ScopedTheme>
      </Story.Section>
      <Story.Section title="Another brand">
        <PaletteScope brandHue={315}>
          <ScopedTheme theme="light">
            <Probe label="other brand" className="bg-mark-brand-opposed" />
          </ScopedTheme>
        </PaletteScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const styleOf = (label: string): CSSStyleDeclaration =>
      getComputedStyle(canvas.getByLabelText(label));
    const fillOf = (label: string): string => styleOf(label).backgroundColor;

    await expect(fillOf("scoped")).toBe(fillOf("named"));
    await expect(fillOf("named in danger")).toBe(fillOf("named"));
    await expect(fillOf("neutral")).toBe("rgb(171, 171, 171)");
    await expect(fillOf("scoped in dark")).not.toBe(fillOf("scoped"));
    await expect(fillOf("other brand")).not.toBe(fillOf("named"));
    // Forced colors would paint every mark in the color of the page.
    await expect(styleOf("named").getPropertyValue("forced-color-adjust")).toBe(
      "none",
    );
  },
};
