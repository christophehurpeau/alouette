import { expect, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import { RobotRegularIcon } from "alouette-icons/phosphor-icons/Robot";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { PressableBox, type PressableBoxProps } from "../actions/PressableBox";
import { Box } from "../containers/Box";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Avatar } from "./Avatar";
import { AvatarGroup, type AvatarGroupProps } from "./AvatarGroup";
import { AvatarImage } from "./AvatarImage";

type ThisStory = StoryObj<typeof AvatarGroup>;

export default {
  title: "alouette/Data/AvatarGroup",
  component: AvatarGroup,
  parameters: {
    componentSubtitle:
      "Several people as overlapping avatars, the ones that do not fit counted in a last chip.",
  },
  argTypes: {
    children: { control: false },
    max: { control: "number" },
    total: { control: "number" },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      table: { defaultValue: { summary: "md" } },
    },
    shape: {
      control: "inline-radio",
      options: ["circle", "square"],
      table: { defaultValue: { summary: "circle" } },
    },
    ringClassName: {
      control: "text",
      table: { defaultValue: { summary: "bg-surface" } },
    },
  },
} satisfies Meta<typeof AvatarGroup>;

// Inlined, so the stories read nothing from the network.
function portraitUri(ground: string, color: string): string {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" fill="${ground}"/><circle cx="20" cy="15" r="8" fill="${color}"/><circle cx="20" cy="40" r="15" fill="${color}"/></svg>`,
  )}`;
}

// The widest initials, the last ones under "+N".
function WideInitialsGroup(props: PeopleGroupProps): ReactNode {
  return (
    <AvatarGroup aria-label="Maintainers" max={3} total={24} {...props}>
      <Avatar name="Margaret Whitman" />
      <Avatar name="Walter Morgan" />
      <Avatar name="Mia Matthews" />
    </AvatarGroup>
  );
}

type PeopleGroupProps = Omit<AvatarGroupProps, "aria-label" | "children"> &
  Partial<Pick<AvatarGroupProps, "aria-label">>;

function PeopleGroup(props: PeopleGroupProps): ReactNode {
  return (
    <AvatarGroup aria-label="Reviewers" {...props}>
      <Avatar name="Ada Lovelace" />
      <Avatar name="Camille Hurel" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Margaret Whitman" />
      <Avatar name="Katherine Johnson" />
    </AvatarGroup>
  );
}

function MixedGroup(props: PeopleGroupProps): ReactNode {
  return (
    <AvatarGroup aria-label="Contributors" {...props}>
      <Avatar
        name="Ada Lovelace"
        image={<AvatarImage src={portraitUri("#e3d0f0", "#7a3e9d")} />}
      />
      <Avatar name="Camille Hurel" />
      <Avatar
        name="Grace Hopper"
        image={<AvatarImage src={portraitUri("#c9ead8", "#1f7a4d")} />}
      />
      <Avatar name="Build bot" icon={<RobotRegularIcon />} />
      <Avatar name="Katherine Johnson" />
    </AvatarGroup>
  );
}

function PressableGroup({
  ringClassName,
  forceStyle,
  onPress,
}: Pick<AvatarGroupProps, "ringClassName"> &
  Pick<PressableBoxProps, "forceStyle" | "onPress">): ReactNode {
  return (
    <PressableBox
      accent="neutral"
      aria-label="View the 5 reviewers"
      className="flex-row items-center self-start gap-xs rounded-full px-sm min-h-control-md"
      forceStyle={forceStyle}
      onPress={onPress}
    >
      <PeopleGroup max={3} ringClassName={ringClassName} />
      <Icon
        icon={<CaretRightRegularIcon />}
        size={18}
        className="text-on-tonal"
      />
    </PressableBox>
  );
}

export const PreviewAvatarGroupStory: ThisStory = {
  name: "AvatarGroup Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Reviewers", max: 3, ringClassName: "bg-screen" },
  render: (args) => (
    <AvatarGroup {...args}>
      <Avatar name="Ada Lovelace" />
      <Avatar name="Camille Hurel" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Margaret Whitman" />
      <Avatar name="Katherine Johnson" />
    </AvatarGroup>
  ),
};

export const VariantsAvatarGroupStory: ThisStory = {
  name: "AvatarGroup Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Number of avatars">
        <Story.SubSection title="2">
          <AvatarGroup aria-label="Reviewers">
            <Avatar name="Ada Lovelace" />
            <Avatar name="Camille Hurel" />
          </AvatarGroup>
        </Story.SubSection>
        <Story.SubSection title="4">
          <AvatarGroup aria-label="Reviewers">
            <Avatar name="Ada Lovelace" />
            <Avatar name="Camille Hurel" />
            <Avatar name="Grace Hopper" />
            <Avatar name="Margaret Whitman" />
          </AvatarGroup>
        </Story.SubSection>
        <Story.SubSection title="max=3 of 5">
          <PeopleGroup max={3} />
        </Story.SubSection>
        <Story.SubSection title="max=3, total=24">
          <PeopleGroup max={3} total={24} />
        </Story.SubSection>
        <Story.SubSection title="max=3, total=1283">
          <PeopleGroup max={3} total={1283} />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Sizes">
        <Story.SubSection title="size=sm">
          <PeopleGroup size="sm" max={4} />
          <PeopleGroup size="sm" max={4} total={24} />
        </Story.SubSection>
        <Story.SubSection title="size=md (default)">
          <PeopleGroup size="md" max={4} />
          <PeopleGroup size="md" max={4} total={24} />
        </Story.SubSection>
        <Story.SubSection title="size=lg">
          <PeopleGroup size="lg" max={4} />
          <PeopleGroup size="lg" max={4} total={24} />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Pictures, initials and icons">
        <MixedGroup size="sm" max={4} />
        <MixedGroup size="md" max={4} />
        <MixedGroup size="lg" max={4} />
      </Story.Section>

      <Story.Section withSurface title="Widest initials">
        <WideInitialsGroup size="sm" />
        <WideInitialsGroup size="md" />
        <WideInitialsGroup size="lg" />
      </Story.Section>

      <Story.Section withSurface title="Shape">
        <Story.SubSection title="shape=square">
          <MixedGroup shape="square" size="sm" max={4} />
          <MixedGroup shape="square" size="md" max={4} />
          <MixedGroup shape="square" size="lg" max={4} />
        </Story.SubSection>
      </Story.Section>

      <Story.Section title="Grounds">
        <Story.SubSection title="page, ringClassName=bg-screen">
          <MixedGroup max={4} ringClassName="bg-screen" />
        </Story.SubSection>
        <Story.SubSection title="surface (default)">
          <Box className="surface surface-sm">
            <MixedGroup max={4} />
          </Box>
        </Story.SubSection>
        <Story.SubSection title="highlight, ringClassName=bg-highlight">
          <Box className="surface surface-sm bg-highlight">
            <MixedGroup max={4} ringClassName="bg-highlight" />
          </Box>
        </Story.SubSection>
        <Story.SubSection title="accented surface (default)">
          <Box accent="info" className="surface surface-sm">
            <MixedGroup max={4} />
          </Box>
          <Box accent="success" className="surface surface-sm">
            <MixedGroup max={4} />
          </Box>
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="In a pressable">
        <Story.SubSection title="rest">
          <PressableGroup ringClassName="bg-interactive-tonal-pressable group-hover:bg-interactive-tonal-hover group-active:bg-interactive-tonal-active" />
        </Story.SubSection>
        <Story.SubSection title="hover">
          <PressableGroup
            forceStyle="hover"
            ringClassName="bg-interactive-tonal-hover"
          />
        </Story.SubSection>
        <Story.SubSection title="press">
          <PressableGroup
            forceStyle="press"
            ringClassName="bg-interactive-tonal-active"
          />
        </Story.SubSection>
      </Story.Section>
    </Story>
  ),
};

function GrowingGroup(): ReactNode {
  const [total, setTotal] = useState(5);
  return (
    <View className="flex-row items-center gap-m">
      <AvatarGroup
        aria-label="Participants"
        size="lg"
        max={2}
        total={total}
        ringClassName="bg-screen"
        overflowLabel={(count) => `et ${count} autres`}
      >
        <Avatar size="sm" name="Ada Lovelace" />
        <Avatar size="sm" name="Camille Hurel" />
        <Avatar size="sm" name="Grace Hopper" />
      </AvatarGroup>
      <Button
        text="Add a participant"
        onPress={() => {
          setTotal(total + 1);
        }}
      />
    </View>
  );
}

const onPressGroup = fn();

export const TestsAvatarGroupStory: ThisStory = {
  name: "AvatarGroup Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => {
    onPressGroup.mockClear();
  },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="All shown">
        <AvatarGroup aria-label="Authors" ringClassName="bg-screen">
          <Avatar name="Ada Lovelace" />
          {null}
          <Avatar name="Camille Hurel" />
        </AvatarGroup>
      </Story.Section>
      <Story.Section title="Overflow">
        <PeopleGroup
          aria-label="First reviewers"
          max={3}
          ringClassName="bg-screen"
        />
      </Story.Section>
      <Story.Section title="Widest initials">
        <WideInitialsGroup aria-label="Small" size="sm" />
        <WideInitialsGroup aria-label="Medium" size="md" />
        <WideInitialsGroup aria-label="Large" size="lg" />
      </Story.Section>
      <Story.Section title="Total">
        <GrowingGroup />
      </Story.Section>
      <Story.Section title="In a pressable">
        <PressableGroup
          ringClassName="bg-interactive-tonal-pressable"
          onPress={onPressGroup}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const namesIn = (group: HTMLElement): (string | null)[] =>
      within(group)
        .getAllByRole("img")
        .map((image) => image.getAttribute("aria-label"));

    // Nothing to count: no "+0", and a null child is not an avatar.
    const authors = canvas.getByRole("group", { name: "Authors" });
    await expect(namesIn(authors)).toEqual(["Ada Lovelace", "Camille Hurel"]);

    // `max` avatars, each under its own name, then the rest.
    const reviewers = canvas.getByRole("group", { name: "First reviewers" });
    await expect(namesIn(reviewers)).toEqual([
      "Ada Lovelace",
      "Camille Hurel",
      "Grace Hopper",
      "2 more",
    ]);
    const more = within(reviewers).getByRole("img", { name: "2 more" });
    await expect(more).toHaveTextContent("+2");

    // The chip is a disc of the avatars' size, and the group no higher.
    const { width, height } = more.getBoundingClientRect();
    await expect([width, height]).toEqual([32, 32]);
    await expect(reviewers.getBoundingClientRect().height).toBe(32);

    // Each one covers the end of the one before it, whatever the platform.
    const ada = within(reviewers).getByRole("img", { name: "Ada Lovelace" });
    const camille = within(reviewers).getByRole("img", {
      name: "Camille Hurel",
    });
    const { left, top } = camille.getBoundingClientRect();
    await expect(left).toBeLessThan(ada.getBoundingClientRect().right);
    await expect(
      camille.contains(document.elementFromPoint(left + 1, top + 16)),
    ).toBe(true);

    // No initial goes under the next avatar's ring, even the widest.
    for (const name of ["Small", "Medium", "Large"]) {
      const images = within(canvas.getByRole("group", { name })).getAllByRole(
        "img",
      );
      for (const [index, image] of images.slice(0, -1).entries()) {
        await expect(
          image.firstElementChild?.getBoundingClientRect().right,
        ).toBeLessThanOrEqual(
          (images[index + 1]?.getBoundingClientRect().left ?? 0) - 2,
        );
      }
    }

    // The group's size wins over the avatars' own; `total` counts the people
    // who are not loaded, and follows a change.
    const participants = canvas.getByRole("group", { name: "Participants" });
    await expect(namesIn(participants)).toEqual([
      "Ada Lovelace",
      "Camille Hurel",
      "et 3 autres",
    ]);
    for (const image of within(participants).getAllByRole("img")) {
      await expect(image.getBoundingClientRect().height).toBe(40);
    }
    await userEvent.click(
      canvas.getByRole("button", { name: "Add a participant" }),
    );
    await expect(
      within(participants).getByRole("img", { name: "et 4 autres" }),
    ).toHaveTextContent("+4");

    // Display-only: the pressable around the group takes the press, once.
    const pressable = canvas.getByRole("button", {
      name: "View the 5 reviewers",
    });
    await userEvent.click(within(pressable).getByText("+"));
    await expect(onPressGroup).toHaveBeenCalledTimes(1);
  },
};
