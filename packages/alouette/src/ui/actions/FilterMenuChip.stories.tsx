import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  UserDuotoneIcon,
  UserRegularIcon,
} from "alouette-icons/phosphor-icons/User";
import { type ReactNode, useState } from "react";
import { DensityScope } from "../containers/DensityScope";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { Button } from "./Button";
import { FilterMenuChip, type FilterMenuChipProps } from "./FilterMenuChip";
import { Menu } from "./Menu";
import { MenuItem } from "./MenuItem";

type ThisStory = StoryObj<typeof FilterMenuChip>;

export default {
  title: "alouette/Actions/FilterMenuChip",
  component: FilterMenuChip,
  parameters: {
    componentSubtitle:
      "The trigger of a filter's menu: its label over the value it is set to",
    docs: {
      description: {
        component: `### Anatomy
Two lines in one control height: the filter's \`label\` on top and its \`value\` below, bold, truncated on one line — the value is cut first, the label (a word or two) only past the chip's max width. With no value set, the second line is the \`placeholder\` ("Any", "All authors"), so every chip of a row has the same height and the default is said out loud. A trailing caret says it opens a list.

### Material
\`tonal\`, neutral with no value and accented with one — the same family as \`ToggleButton\`.

### Usage
Spread \`Menu\`'s trigger params onto it; the choice is the menu's \`MenuItem\`s with \`checked\`.
~~~tsx
<Menu
  label="Author"
  align="start"
  render={(trigger) => (
    <FilterMenuChip {...trigger} label="Author" value={author} placeholder="Any" />
  )}
>
  <MenuItem checked={author === undefined} label="Any author" onPress={() => setAuthor(undefined)} />
  <MenuItem checked={author === "alice"} label="alice" onPress={() => setAuthor("alice")} />
</Menu>
~~~

It is a menu button (\`aria-haspopup\`, \`aria-expanded\`), named "Author: alice" — never a toggle with \`aria-pressed\`. Comfortable density only fits two lines in the 44px control; a compact \`DensityScope\` tightens their leading to the 36px one.`,
      },
    },
  },
} satisfies Meta<typeof FilterMenuChip>;

interface AuthorFilterProps {
  defaultValue?: string;
}

function AuthorFilter({ defaultValue }: AuthorFilterProps): ReactNode {
  const [author, setAuthor] = useState(defaultValue);
  return (
    <Menu
      label="Author"
      align="start"
      render={(trigger) => (
        <FilterMenuChip
          {...trigger}
          label="Author"
          value={author}
          placeholder="Any"
        />
      )}
    >
      <MenuItem
        checked={author === undefined}
        label="Any author"
        onPress={() => {
          setAuthor(undefined);
        }}
      />
      <MenuItem
        checked={author === "alice"}
        label="alice"
        onPress={() => {
          setAuthor("alice");
        }}
      />
      <MenuItem
        checked={author === "bob"}
        label="bob"
        onPress={() => {
          setAuthor("bob");
        }}
      />
    </Menu>
  );
}

interface ChecksFilterProps {
  defaultValue?: string;
}

function ChecksFilter({ defaultValue }: ChecksFilterProps): ReactNode {
  const [checks, setChecks] = useState(defaultValue);
  return (
    <Menu
      label="Checks"
      align="start"
      render={(trigger) => (
        <FilterMenuChip
          {...trigger}
          label="Checks"
          value={checks}
          placeholder="Any"
        />
      )}
    >
      <MenuItem
        checked={checks === undefined}
        label="Any checks"
        onPress={() => {
          setChecks(undefined);
        }}
      />
      <MenuItem
        checked={checks === "Passing"}
        label="Passing"
        onPress={() => {
          setChecks("Passing");
        }}
      />
      <MenuItem
        checked={checks === "Failing"}
        label="Failing"
        onPress={() => {
          setChecks("Failing");
        }}
      />
    </Menu>
  );
}

function FilterRow(): ReactNode {
  return (
    <View className="flex-row flex-wrap items-center gap-xs">
      <AuthorFilter defaultValue="alice" />
      <ChecksFilter />
      <Button accent="neutral" variant="soft" size="sm" text="Clear" />
    </View>
  );
}

export const FilterMenuChipPreviewStory: ThisStory = {
  name: "FilterMenuChip Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: () => <FilterRow />,
};

interface StaticChipProps {
  accent?: FilterMenuChipProps["accent"];
  value?: string;
  label?: string;
  forceStyle?: FilterMenuChipProps["forceStyle"];
  disabled?: boolean;
  expanded?: boolean;
  withIcon?: boolean;
}

function StaticChip({
  accent,
  value,
  label = "Author",
  forceStyle,
  disabled,
  expanded = false,
  withIcon = false,
}: StaticChipProps): ReactNode {
  return (
    <FilterMenuChip
      ref={null}
      accent={accent}
      aria-haspopup="menu"
      aria-expanded={expanded}
      label={label}
      value={value}
      placeholder="Any"
      forceStyle={forceStyle}
      disabled={disabled}
      icon={withIcon ? <UserRegularIcon /> : undefined}
      activeIcon={withIcon ? <UserDuotoneIcon /> : undefined}
      onPress={() => {}}
    />
  );
}

function StatesRow(): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      {([undefined, "hover", "focus", "press", "disabled"] as const).map(
        (state) => (
          <StoryGrid.Col key={state ?? "default"} title={stateTitle(state)}>
            <View className="gap-xs p-xxs">
              <StaticChip
                disabled={state === "disabled"}
                forceStyle={state === "disabled" ? undefined : state}
              />
              <StaticChip
                value="alice"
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

function DensityRow(): ReactNode {
  return (
    <View className="flex-row flex-wrap items-center gap-xs">
      <StaticChip />
      <StaticChip value="alice" />
      <Button size="md" accent="neutral" text="Button" />
    </View>
  );
}

export const FilterMenuChipVariantsStory: ThisStory = {
  name: "FilterMenuChip Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="States">
        <StatesRow />
      </Story.Section>

      <Story.Section withSurface title="Accents">
        <View className="flex-row flex-wrap gap-xs">
          <StaticChip accent="brand" value="alice" />
          <StaticChip accent="brand-opposed" value="alice" />
          <StaticChip accent="danger" value="alice" />
          <StaticChip accent="neutral" value="alice" />
          <StaticChip accent="neutral" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Open">
        <View className="flex-row flex-wrap gap-xs">
          <StaticChip expanded />
          <StaticChip expanded value="alice" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="With an icon">
        <View className="flex-row flex-wrap gap-xs">
          <StaticChip withIcon />
          <StaticChip withIcon value="alice" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Density">
        <Story.SubSection title="comfortable">
          <DensityRow />
        </Story.SubSection>
        <Story.SubSection title="compact">
          <DensityScope density="compact">
            <DensityRow />
          </DensityScope>
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Long value">
        <View className="w-[320px] flex-row flex-wrap gap-xs">
          <StaticChip
            label="Repository"
            value="christophehurpeau/alouette-design-system"
          />
          <StaticChip
            withIcon
            label="Author"
            value="a-very-long-github-login"
          />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Filter row">
        <FilterRow />
      </Story.Section>
    </Story>
  ),
};

export const FilterMenuChipMenuStory: ThisStory = {
  name: "FilterMenuChip Menu",
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Author">
        <View className="flex-row">
          <AuthorFilter />
        </View>
      </Story.Section>
      <Story.Section withSurface title="Long value">
        <View className="w-[320px] flex-row">
          <StaticChip
            label="Repository"
            value="christophehurpeau/alouette-design-system"
          />
        </View>
      </Story.Section>
      <Story.Section withSurface title="Compact">
        <DensityScope density="compact">
          <View className="flex-row">
            <StaticChip label="Compact" value="alice" />
          </View>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Author: Any" });

    await expect(chip).toHaveAttribute("aria-haspopup", "menu");
    await expect(chip).toHaveAttribute("aria-expanded", "false");
    await expect(chip).not.toHaveAttribute("aria-pressed");
    await expect(chip.getBoundingClientRect().height).toBe(44);
    const neutralGround = getComputedStyle(chip).backgroundColor;

    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: "alice" }),
    );

    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Author: alice" }),
      ).toBeVisible(),
    );
    // A set filter takes the accent, brand outside an accent scope; waited
    // for, the ground transitioning.
    await waitFor(() =>
      expect(
        getComputedStyle(canvas.getByRole("button", { name: "Author: alice" }))
          .backgroundColor,
      ).not.toBe(neutralGround),
    );

    const longChip = canvas.getByRole("button", {
      name: "Repository: christophehurpeau/alouette-design-system",
    });
    await expect(longChip.getBoundingClientRect().height).toBe(44);

    const compactChip = canvas.getByRole("button", { name: "Compact: alice" });
    await expect(compactChip.getBoundingClientRect().height).toBe(36);
  },
};
