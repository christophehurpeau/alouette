import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HashRegularIcon } from "alouette-icons/phosphor-icons/Hash";
import { UserRegularIcon } from "alouette-icons/phosphor-icons/User";
import { type ReactNode, useState } from "react";
import { DensityScope } from "../containers/DensityScope";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { Tag, type TagProps } from "./Tag";
import { TagGroup } from "./TagGroup";

type ThisStory = StoryObj<typeof Tag>;

export default {
  title: "alouette/Data/Tag",
  component: Tag,
  parameters: {
    componentSubtitle: "A value the user attached and can remove",
  },
  argTypes: {
    accent: {
      description: "The accent of the tag",
      control: "select",
      options: neutralAndAccents,
      table: { defaultValue: { summary: "brand" } },
    },
    label: { description: "The value", control: "text" },
    disabled: {
      description: "Whether the tag can be removed for now",
      control: "boolean",
    },
  },
} satisfies Meta<typeof Tag>;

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

export const TagPreviewStory: ThisStory = {
  name: "Tag Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { label: "design-system", onRemove: fn() },
  render: (args) => <Tag {...args} />,
};

export const TagVariantsStory: ThisStory = {
  name: "Tag Variants",
  render: () => (
    <Story>
      <Story.Section title="Accents">
        <TagGroup aria-label="Accents">
          {neutralAndAccents.map((accent) => (
            <Tag key={accent} accent={accent} label={accent} onRemove={fn()} />
          ))}
        </TagGroup>
      </Story.Section>

      <Story.Section title="Icon">
        <TagGroup aria-label="Icons">
          {neutralAndAccents.map((accent) => (
            <Tag
              key={accent}
              accent={accent}
              icon={<UserRegularIcon />}
              label={accent}
              onRemove={fn()}
            />
          ))}
        </TagGroup>
      </Story.Section>

      <Story.Section withSurface title="On a surface">
        <TagGroup aria-label="On a surface">
          <Tag accent="neutral" label="neutral" onRemove={fn()} />
          <Tag label="brand" onRemove={fn()} />
          <Tag disabled label="disabled" onRemove={fn()} />
        </TagGroup>
      </Story.Section>

      <Story.Section accent="info" title="Inherited accent">
        <Tag label="info" onRemove={fn()} />
      </Story.Section>

      <Story.Section title="States">
        {(["neutral", "brand"] as const).map((accent) => (
          <TagGroup key={accent} aria-label={`States, ${accent}`}>
            <Tag accent={accent} label="rest" onRemove={fn()} />
            <Tag
              accent={accent}
              forceStyle="hover"
              label="hover"
              onRemove={fn()}
            />
            <Tag
              accent={accent}
              forceStyle="focus"
              label="focus"
              onRemove={fn()}
            />
            <Tag
              accent={accent}
              forceStyle="press"
              label="press"
              onRemove={fn()}
            />
            <Tag
              disabled
              accent={accent}
              icon={<HashRegularIcon />}
              label="disabled"
              onRemove={fn()}
            />
          </TagGroup>
        ))}
      </Story.Section>

      <Story.Section title="Long label">
        <View className="w-[320px]">
          <TagGroup aria-label="Long labels">
            <Tag
              label="christophehurpeau/alouette-design-system-documentation"
              onRemove={fn()}
            />
            <Tag
              icon={<UserRegularIcon />}
              label="augusta.ada.king.countess.of.lovelace@alouette.example"
              onRemove={fn()}
            />
          </TagGroup>
        </View>
        <Tag
          className="max-w-[200px]"
          label="christophehurpeau/alouette-design-system-documentation"
          onRemove={fn()}
        />
      </Story.Section>

      <Story.Section title="Wrapping">
        <View className="w-[320px]">
          <RemovableTags
            aria-label="Keywords"
            labels={[
              "ui",
              "design-system",
              "react-native",
              "accessibility",
              "web",
              "theming",
              "dark mode",
            ]}
          />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <View className="w-[320px]">
            <RemovableTags
              aria-label="Compact keywords"
              icon={<HashRegularIcon />}
              labels={["ui", "design-system", "react-native", "accessibility"]}
            />
          </View>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

/** The chip drawn around a tag's label. */
function chipOf(label: HTMLElement): HTMLElement {
  const chip = label.parentElement;
  if (!chip) throw new Error("Expected the chip of the tag");
  return chip;
}

const removeAlouette = fn();
const removeOctoOrg = fn();

export const TagTestsStory: ThisStory = {
  name: "Tag Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Standalone">
        <Tag label="alouette" onRemove={removeAlouette} />
        <Tag
          disabled
          label="octo-org"
          removeLabel={(label) => `Retirer ${label}`}
          onRemove={removeOctoOrg}
        />
      </Story.Section>
      <Story.Section title="Long label">
        <View aria-label="Narrow frame" className="w-[200px]">
          <Tag
            label="christophehurpeau/alouette-design-system"
            onRemove={fn()}
          />
        </View>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <Tag label="compact" onRemove={fn()} />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    removeAlouette.mockClear();
    removeOctoOrg.mockClear();
    const canvas = within(canvasElement);

    const remove = canvas.getByRole("button", { name: "Remove alouette" });
    await userEvent.click(remove);
    await expect(removeAlouette).toHaveBeenCalledTimes(1);

    remove.blur();
    await userEvent.tab();
    await expect(remove).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(removeAlouette).toHaveBeenCalledTimes(3);

    // The ring is on the disc, and none on the wider tap target.
    await expect(getComputedStyle(remove).outlineWidth).toBe("0px");
    const disc = remove.firstElementChild;
    if (!disc) throw new Error("Expected the disc of the remove button");
    await expect(getComputedStyle(disc).outlineWidth).toBe("2px");

    const disabled = canvas.getByRole("button", { name: "Retirer octo-org" });
    await expect(disabled).toBeDisabled();
    disabled.click();
    await expect(removeOctoOrg).not.toHaveBeenCalled();

    // Outside a group there is no list to be an item of.
    await expect(canvas.queryByRole("listitem")).toBe(null);

    // A full tap target over a shorter chip.
    const target = remove.getBoundingClientRect();
    await expect(target.width).toBe(44);
    await expect(target.height).toBe(44);
    const chip = chipOf(canvas.getByText("alouette"));
    await expect(chip.getBoundingClientRect().height).toBe(32);

    const compact = canvas.getByRole("button", { name: "Remove compact" });
    await expect(compact.getBoundingClientRect().width).toBe(36);
    await expect(compact.getBoundingClientRect().height).toBe(36);
    await expect(
      chipOf(canvas.getByText("compact")).getBoundingClientRect().height,
    ).toBe(28);

    // A long label is cut on its line, and the button stays in the frame.
    const frame = canvas.getByLabelText("Narrow frame").getBoundingClientRect();
    const longLabel = canvas.getByText(
      "christophehurpeau/alouette-design-system",
    );
    await expect(longLabel.scrollWidth).toBeGreaterThan(longLabel.clientWidth);
    await expect(chipOf(longLabel).getBoundingClientRect().height).toBe(32);
    await expect(
      canvas
        .getByRole("button", {
          name: "Remove christophehurpeau/alouette-design-system",
        })
        .getBoundingClientRect().right,
    ).toBe(frame.right);
  },
};

export const TagGroupTestsStory: ThisStory = {
  name: "Tag Group Tests",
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
  },
};
