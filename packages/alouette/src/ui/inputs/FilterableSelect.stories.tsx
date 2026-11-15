import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookBookmarkRegularIcon } from "alouette-icons/phosphor-icons/BookBookmark";
import { BuildingsRegularIcon } from "alouette-icons/phosphor-icons/Buildings";
import { type ReactNode, useState } from "react";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import {
  FilterableSelect,
  type FilterableSelectProps,
} from "./FilterableSelect";

type ThisStory = StoryObj<typeof FilterableSelect>;

// Long enough to scroll, and to be worth filtering.
function ChristophehurpeauRepositorySelect(
  props: Omit<FilterableSelectProps, "options">,
): ReactNode {
  return (
    <FilterableSelect
      options={[
        {
          label: "christophehurpeau/api-gateway",
          value: "christophehurpeau/api-gateway",
        },
        {
          label: "christophehurpeau/billing",
          value: "christophehurpeau/billing",
        },
        {
          label: "christophehurpeau/billing-legacy (archived)",
          value: "christophehurpeau/billing-legacy",
          disabled: true,
        },
        {
          label: "christophehurpeau/design-system",
          value: "christophehurpeau/design-system",
        },
        { label: "christophehurpeau/docs", value: "christophehurpeau/docs" },
        { label: "christophehurpeau/infra", value: "christophehurpeau/infra" },
        {
          label: "christophehurpeau/ios-app",
          value: "christophehurpeau/ios-app",
        },
        {
          label: "christophehurpeau/android-app",
          value: "christophehurpeau/android-app",
        },
        {
          label: "christophehurpeau/marketing-site",
          value: "christophehurpeau/marketing-site",
        },
        {
          label: "christophehurpeau/notifications",
          value: "christophehurpeau/notifications",
        },
        {
          label: "christophehurpeau/payments",
          value: "christophehurpeau/payments",
        },
        {
          label: "christophehurpeau/search",
          value: "christophehurpeau/search",
        },
        {
          label: "christophehurpeau/terraform-modules",
          value: "christophehurpeau/terraform-modules",
        },
        {
          label: "christophehurpeau/web-app",
          value: "christophehurpeau/web-app",
        },
        {
          label: "christophehurpeau/web-components",
          value: "christophehurpeau/web-components",
        },
      ]}
      {...props}
    />
  );
}

interface RepositorySelectProps extends Omit<FilterableSelectProps, "options"> {
  owner: string | undefined;
}

// The second level: its options only exist once the owner is picked.
function RepositorySelect({
  owner,
  ...props
}: RepositorySelectProps): ReactNode {
  if (owner === "christophehurpeau") {
    return <ChristophehurpeauRepositorySelect {...props} />;
  }
  if (owner === "kestrel-labs") {
    return (
      <FilterableSelect
        options={[
          { label: "kestrel-labs/firmware", value: "kestrel-labs/firmware" },
          {
            label: "kestrel-labs/ground-station",
            value: "kestrel-labs/ground-station",
          },
          { label: "kestrel-labs/telemetry", value: "kestrel-labs/telemetry" },
        ]}
        {...props}
      />
    );
  }
  return <FilterableSelect disabled options={[]} {...props} />;
}

function OwnerRepositoryPicker(): ReactNode {
  const [owner, setOwner] = useState<string>();
  const [repository, setRepository] = useState("");
  return (
    <View className="gap-xs">
      <View className="flex-row flex-wrap gap-xs">
        <FilterableSelect
          aria-label="Owner"
          variant="tonal"
          icon={<BuildingsRegularIcon />}
          placeholder="Owner"
          filterPlaceholder="Filter owners"
          options={[
            { label: "christophehurpeau", value: "christophehurpeau" },
            { label: "kestrel-labs", value: "kestrel-labs" },
          ]}
          value={owner}
          onValueChange={(next) => {
            setOwner(next);
            // A repository belongs to its owner: picking another one drops it.
            if (next !== owner) setRepository("");
          }}
        />
        <RepositorySelect
          // Remounted per owner: the previous owner's repository has no
          // option left to show.
          key={owner}
          aria-label="Repository"
          variant="tonal"
          icon={<BookBookmarkRegularIcon />}
          placeholder="Repository"
          filterPlaceholder="Filter repositories"
          emptyLabel="No repository matches"
          owner={owner}
          value={repository}
          onValueChange={setRepository}
        />
      </View>
      <Text className="font-mono text-xs text-muted">
        repository: {repository === "" ? "none" : repository}
      </Text>
    </View>
  );
}

export default {
  title: "alouette/Inputs/FilterableSelect",
  component: FilterableSelect,
  parameters: {
    componentSubtitle:
      "A Select whose panel opens on a filter input, for a list too long to scan: anchored under its trigger on web, an overlay on iOS/Android.",
  },
  argTypes: {
    placeholder: { control: "text" },
    filterPlaceholder: { control: "text" },
    emptyLabel: { control: "text" },
    variant: { control: "inline-radio", options: ["outlined", "tonal"] },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
} satisfies Meta<typeof FilterableSelect>;

export const FilterableSelectPreviewStory: ThisStory = {
  name: "FilterableSelect Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { placeholder: "Pick a repository...", "aria-label": "Repository" },
  render: (args) => (
    <ChristophehurpeauRepositorySelect onValueChange={fn()} {...args} />
  ),
};

export const FilterableSelectVariantsStory: ThisStory = {
  name: "FilterableSelect Variants",
  render: () => (
    <Story>
      <Story.Section title="Outlined">
        {neutralAndAccents.map((accent) => (
          <Story.SubSection
            key={accent}
            withSurface
            title={accent}
            accent={accent}
          >
            <StoryGrid.Row flexWrap>
              <StoryGrid.Col title="placeholder">
                <ChristophehurpeauRepositorySelect
                  accent={accent}
                  placeholder="Pick a repository..."
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="value">
                <ChristophehurpeauRepositorySelect
                  accent={accent}
                  defaultValue="christophehurpeau/web-app"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="disabled">
                <ChristophehurpeauRepositorySelect
                  disabled
                  accent={accent}
                  defaultValue="christophehurpeau/web-app"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="invalid">
                <ChristophehurpeauRepositorySelect
                  invalid
                  accent={accent}
                  placeholder="Pick a repository..."
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
            </StoryGrid.Row>
          </Story.SubSection>
        ))}
      </Story.Section>

      <Story.Section title="Tonal">
        {neutralAndAccents.map((accent) => (
          <Story.SubSection key={accent} title={accent}>
            <StoryGrid.Row flexWrap>
              <StoryGrid.Col title="placeholder">
                <ChristophehurpeauRepositorySelect
                  accent={accent}
                  variant="tonal"
                  placeholder="Repository"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="icon">
                <ChristophehurpeauRepositorySelect
                  accent={accent}
                  variant="tonal"
                  icon={<BookBookmarkRegularIcon />}
                  defaultValue="christophehurpeau/web-app"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="disabled">
                <ChristophehurpeauRepositorySelect
                  disabled
                  accent={accent}
                  variant="tonal"
                  icon={<BookBookmarkRegularIcon />}
                  defaultValue="christophehurpeau/web-app"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
            </StoryGrid.Row>
          </Story.SubSection>
        ))}
      </Story.Section>

      <Story.Section title="Two levels">
        <Story.SubSection title="Owner, then one of its repositories">
          <OwnerRepositoryPicker />
        </Story.SubSection>
      </Story.Section>

      <Story.Section title="Filtering">
        <Story.SubSection title="Custom filter (prefix of the repository name)">
          <ChristophehurpeauRepositorySelect
            placeholder="Type “web”..."
            filterOption={(option, filter) =>
              option.value
                .slice(option.value.indexOf("/") + 1)
                .startsWith(filter.toLowerCase())
            }
            onValueChange={fn()}
          />
        </Story.SubSection>
        <Story.SubSection title="Filter placeholder and empty label">
          <ChristophehurpeauRepositorySelect
            placeholder="Type “zzz”..."
            filterPlaceholder="Find a repository"
            emptyLabel="No repository matches"
            onValueChange={fn()}
          />
        </Story.SubSection>
      </Story.Section>

      <Story.Section title="Edge Cases">
        <Story.SubSection title="Long label">
          <View className="w-[240px]">
            <ChristophehurpeauRepositorySelect
              defaultValue="christophehurpeau/terraform-modules"
              onValueChange={fn()}
            />
          </View>
        </Story.SubSection>
      </Story.Section>
    </Story>
  ),
};

export const FilterableSelectTestsStory: ThisStory = {
  name: "FilterableSelect Tests",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Accessibility">
        <ChristophehurpeauRepositorySelect
          aria-label="christophehurpeau repository"
          defaultValue="christophehurpeau/billing"
          emptyLabel="No repository matches"
          onValueChange={fn()}
        />
      </Story.Section>
      <Story.Section title="Disabled">
        <ChristophehurpeauRepositorySelect
          disabled
          aria-label="Disabled repository"
          defaultValue="christophehurpeau/billing"
          onValueChange={fn()}
        />
      </Story.Section>
      <Story.Section title="Two levels">
        <OwnerRepositoryPicker />
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The panel is portaled out of the canvas.
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("combobox", {
      name: "christophehurpeau repository",
    });
    await expect(trigger).toHaveTextContent("christophehurpeau/billing");
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    // Pressing it opens a panel under it, a fixed 320px wide, whose filter
    // takes the focus and whose cursor starts on the current value.
    await userEvent.click(trigger);
    const dialog = await body.findByRole("dialog", {
      name: "christophehurpeau repository",
    });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAttribute("aria-controls", dialog.id);
    await expect(dialog.getBoundingClientRect().top).toBeGreaterThan(
      trigger.getBoundingClientRect().bottom,
    );
    await expect(dialog.getBoundingClientRect().width).toBe(320);
    const filter = within(dialog).getByRole("combobox");
    await expect(filter).toHaveFocus();
    await expect(filter).toHaveAttribute("placeholder", "Filter");
    const listbox = within(dialog).getByRole("listbox");
    const billing = within(listbox).getByRole("option", {
      name: "christophehurpeau/billing",
    });
    await expect(billing).toHaveAttribute("aria-selected", "true");
    await expect(filter).toHaveAttribute("aria-activedescendant", billing.id);
    await expect(
      within(listbox).getByRole("option", {
        name: "christophehurpeau/billing-legacy (archived)",
      }),
    ).toHaveAttribute("aria-disabled", "true");

    // Typing narrows the list and moves the cursor to the first match, which
    // Enter picks: the panel closes and the trigger takes the focus back.
    await userEvent.type(filter, "web");
    await expect(within(listbox).getAllByRole("option")).toHaveLength(2);
    await expect(filter).toHaveAttribute(
      "aria-activedescendant",
      within(listbox).getByRole("option", { name: "christophehurpeau/web-app" })
        .id,
    );
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    await expect(trigger).toHaveTextContent("christophehurpeau/web-components");
    await expect(trigger).toHaveFocus();

    // The arrows open it from the keyboard, on an empty filter again; Escape
    // closes it on the value it had.
    await userEvent.keyboard("{ArrowDown}");
    const reopened = await body.findByRole("dialog");
    await expect(within(reopened).getByRole("combobox")).toHaveValue("");
    await userEvent.keyboard("zzz");
    await expect(within(reopened).getByRole("status")).toHaveTextContent(
      "No repository matches",
    );
    await expect(
      within(within(reopened).getByRole("listbox")).queryAllByRole("option"),
    ).toHaveLength(0);
    // Enter on no match keeps the panel open.
    await userEvent.keyboard("{Enter}");
    await expect(body.getByRole("dialog")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    await expect(trigger).toHaveTextContent("christophehurpeau/web-components");
    await expect(trigger).toHaveFocus();

    // Space opens it too; Tab dismisses it rather than leaving the focus
    // behind the panel.
    await userEvent.keyboard(" ");
    await body.findByRole("dialog");
    await userEvent.tab();
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    await expect(trigger).toHaveFocus();

    // A pointer pick, including of the current value, closes the panel.
    await userEvent.click(trigger);
    await userEvent.click(
      await body.findByRole("option", { name: "christophehurpeau/docs" }),
    );
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    await expect(trigger).toHaveTextContent("christophehurpeau/docs");
    await userEvent.click(trigger);
    await userEvent.click(
      await body.findByRole("option", { name: "christophehurpeau/docs" }),
    );
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });

    // A disabled one does not open.
    const disabledTrigger = canvas.getByRole("combobox", {
      name: "Disabled repository",
    });
    await expect(disabledTrigger).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabledTrigger, { pointerEventsCheck: 0 });
    await expect(body.queryByRole("dialog")).toBe(null);

    // Two levels: the repository waits for its owner, then lists only that
    // owner's repositories.
    const owner = canvas.getByRole("combobox", { name: "Owner" });
    const ownerRepository = canvas.getByRole("combobox", {
      name: "Repository",
    });
    await expect(ownerRepository).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(owner);
    await userEvent.click(
      await body.findByRole("option", { name: "kestrel-labs" }),
    );
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    const kestrelRepository = canvas.getByRole("combobox", {
      name: "Repository",
    });
    await expect(kestrelRepository).not.toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.click(kestrelRepository);
    const kestrelOptions = within(
      await body.findByRole("listbox"),
    ).getAllByRole("option");
    await expect(kestrelOptions).toHaveLength(3);
    await userEvent.click(
      body.getByRole("option", { name: "kestrel-labs/telemetry" }),
    );
    await expect(
      canvas.getByText("repository: kestrel-labs/telemetry"),
    ).toBeInTheDocument();
  },
};

export const FilterableSelectOpenPanelStory: ThisStory = {
  name: "FilterableSelect Open Panel",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Owner, then a filtered repository">
        <View className="min-h-[480px]">
          <OwnerRepositoryPicker />
        </View>
      </Story.Section>
    </Story>
  ),

  // Ends with the panel open on a narrowed list, the cursor on its first match.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("combobox", { name: "Owner" }));
    await userEvent.click(
      await body.findByRole("option", { name: "christophehurpeau" }),
    );
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });

    await userEvent.click(canvas.getByRole("combobox", { name: "Repository" }));
    const dialog = await body.findByRole("dialog", { name: "Repository" });
    const filter = within(dialog).getByRole("combobox");
    await expect(filter).toHaveAttribute("placeholder", "Filter repositories");
    await userEvent.type(filter, "app");
    const matches = within(dialog).getAllByRole("option");
    await expect(matches.map((option) => option.textContent)).toEqual([
      "christophehurpeau/ios-app",
      "christophehurpeau/android-app",
      "christophehurpeau/web-app",
    ]);
    await expect(filter).toHaveAttribute(
      "aria-activedescendant",
      matches[0]?.id,
    );
  },
};
