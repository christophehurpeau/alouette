import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { UserRegularIcon } from "alouette-icons/phosphor-icons/User";
import { type ReactNode, useId, useState } from "react";
import { DensityScope } from "../containers/DensityScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Tag, type TagProps } from "./Tag";
import { TagGroup } from "./TagGroup";

type ThisStory = StoryObj<typeof TagGroup>;

export default {
  title: "alouette/Data/TagGroup",
  component: TagGroup,
  parameters: {
    componentSubtitle: "The list of the tags of one value",
  },
  argTypes: {
    children: { control: false },
  },
} satisfies Meta<typeof TagGroup>;

const keywords = [
  "ui",
  "design-system",
  "react-native",
  "accessibility",
  "web",
  "theming",
  "dark mode",
];

interface RemovableTagsProps extends Pick<
  TagProps,
  "accent" | "className" | "icon"
> {
  "aria-label": string;
  labels: string[];
}

function RemovableTags({
  "aria-label": ariaLabel,
  labels: initialLabels,
  ...tagProps
}: RemovableTagsProps): ReactNode {
  const [labels, setLabels] = useState(initialLabels);
  return (
    <TagGroup aria-label={ariaLabel}>
      {labels.map((label) => (
        <Tag
          key={label}
          {...tagProps}
          label={label}
          onRemove={() => {
            setLabels((current) => current.filter((item) => item !== label));
          }}
        />
      ))}
    </TagGroup>
  );
}

function LabelledTags(): ReactNode {
  const labelId = useId();
  return (
    <View>
      <Text nativeID={labelId} className="font-body-bold">
        Recipients
      </Text>
      <TagGroup aria-labelledby={labelId}>
        <Tag icon={<UserRegularIcon />} label="Ada" onRemove={fn()} />
        <Tag icon={<UserRegularIcon />} label="Grace" onRemove={fn()} />
      </TagGroup>
    </View>
  );
}

/** Removing one locks the first, then removes it a moment later, as a request. */
function LockingTags(): ReactNode {
  const [names, setNames] = useState(["Ada", "Grace", "Katherine", "Margaret"]);
  const [locked, setLocked] = useState(false);
  return (
    <TagGroup aria-label="Reviewers">
      {names.map((name) => (
        <Tag
          key={name}
          disabled={locked ? name === "Ada" : false}
          label={name}
          onRemove={() => {
            setLocked(true);
            setTimeout(() => {
              setNames((current) => current.filter((item) => item !== name));
            }, 50);
          }}
        />
      ))}
    </TagGroup>
  );
}

export const TagGroupPreviewStory: ThisStory = {
  name: "TagGroup Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "Keywords",
    children: [
      <Tag key="ui" label="ui" onRemove={fn()} />,
      <Tag key="web" label="web" onRemove={fn()} />,
    ],
  },
  render: (args) => <TagGroup {...args} />,
};

export const TagGroupVariantsStory: ThisStory = {
  name: "TagGroup Variants",
  render: () => (
    <Story>
      <Story.Section title="One line">
        <RemovableTags aria-label="Short keywords" labels={["ui", "web"]} />
      </Story.Section>

      <Story.Section title="Named by a visible label">
        <LabelledTags />
      </Story.Section>

      <Story.Section title="Wrapping">
        <View className="w-[320px]">
          <RemovableTags aria-label="Keywords" labels={keywords} />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <View className="w-[320px]">
            <RemovableTags aria-label="Compact keywords" labels={keywords} />
          </View>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

export const TagGroupTestsStory: ThisStory = {
  name: "TagGroup Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Recipients">
        <RemovableTags
          aria-label="Recipients"
          icon={<UserRegularIcon />}
          labels={["Ada", "Grace", "Katherine", "Margaret"]}
        />
      </Story.Section>
      <Story.Section title="Locked while it is removed">
        <LockingTags />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Recipients" });
    const removeButton = (name: string): HTMLElement =>
      within(list).getByRole("button", { name: `Remove ${name}` });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(4);

    // Each remove button is a Tab stop.
    await userEvent.tab();
    await expect(removeButton("Ada")).toHaveFocus();
    await userEvent.tab();
    await expect(removeButton("Grace")).toHaveFocus();

    // The focus goes to the tag taking the place of the removed one…
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(removeButton("Katherine")).toHaveFocus());
    await expect(within(list).getAllByRole("listitem")).toHaveLength(3);

    // …and to the one before it when it was the last.
    await userEvent.tab();
    await expect(removeButton("Margaret")).toHaveFocus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(removeButton("Katherine")).toHaveFocus());

    await userEvent.click(removeButton("Ada"));
    await waitFor(() => expect(removeButton("Katherine")).toHaveFocus());
    await expect(within(list).getAllByRole("listitem")).toHaveLength(1);

    // A tag disabled meanwhile keeps its place, and is not one to go to.
    const reviewers = canvas.getByRole("list", { name: "Reviewers" });
    const removeReviewer = (name: string): HTMLElement =>
      within(reviewers).getByRole("button", { name: `Remove ${name}` });
    await userEvent.click(removeReviewer("Grace"));
    await waitFor(() => expect(removeReviewer("Katherine")).toHaveFocus());
    await expect(removeReviewer("Ada")).toBeDisabled();
    await userEvent.click(removeReviewer("Margaret"));
    await waitFor(() => expect(removeReviewer("Katherine")).toHaveFocus());
  },
};
