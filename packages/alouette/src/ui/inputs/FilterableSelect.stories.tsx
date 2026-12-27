import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookBookmarkRegularIcon } from "alouette-icons/phosphor-icons/BookBookmark";
import { BuildingsRegularIcon } from "alouette-icons/phosphor-icons/Buildings";
import { CheckCircleRegularIcon } from "alouette-icons/phosphor-icons/CheckCircle";
import { CircleHalfRegularIcon } from "alouette-icons/phosphor-icons/CircleHalf";
import { FileTextRegularIcon } from "alouette-icons/phosphor-icons/FileText";
import { PencilSimpleRegularIcon } from "alouette-icons/phosphor-icons/PencilSimple";
import {
  PlusDuotoneIcon,
  PlusRegularIcon,
} from "alouette-icons/phosphor-icons/Plus";
import { type ReactNode, useState } from "react";
import { IconButton } from "../actions/IconButton";
import { Avatar } from "../data/Avatar";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { finishAnimations } from "../story-components/finishAnimations";
import {
  type FilterableMultipleSelectProps,
  FilterableSelect,
  type FilterableSelectProps,
} from "./FilterableSelect";

// The controls drive the single-value form.
type ThisStory = StoryObj<FilterableSelectProps>;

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
  owner: string;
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
  const [owner, setOwner] = useState("");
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
            // A repository belongs to its owner.
            setRepository("");
          }}
        />
        <RepositorySelect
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

// Projects grouped by status, and a filter action creating the project the
// filter did not find, in the backlog.
function ProjectPicker(): ReactNode {
  const [created, setCreated] = useState<string[]>([]);
  const [project, setProject] = useState("search");
  return (
    <View className="gap-xs">
      <FilterableSelect
        aria-label="Project"
        filterPlaceholder="Filter projects"
        emptyLabel="No project matches"
        options={[
          { label: "No project", value: "none" },
          {
            label: "In Progress",
            icon: <CircleHalfRegularIcon />,
            accent: "info",
            options: [
              { label: "Checkout redesign", value: "checkout" },
              { label: "Search v2", value: "search" },
            ],
          },
          {
            label: "Ready for Dev",
            icon: <CheckCircleRegularIcon />,
            accent: "success",
            options: [{ label: "Invoices export", value: "invoices" }],
          },
          {
            label: "Spec",
            icon: <FileTextRegularIcon />,
            options: [{ label: "Dark mode", value: "dark-mode" }],
          },
          {
            label: "Backlog",
            options: [
              { label: "Audit log", value: "audit-log" },
              ...created.map((name) => ({ label: name, value: name })),
            ],
          },
        ]}
        filterAction={{
          icon: <PlusRegularIcon />,
          activeIcon: <PlusDuotoneIcon />,
          label: "New project",
          onPress: (filter) => {
            if (filter === "") return;
            setCreated((previous) => [...previous, filter]);
            setProject(filter);
          },
        }}
        value={project}
        onValueChange={setProject}
      />
      <Text className="font-mono text-xs text-muted">project: {project}</Text>
    </View>
  );
}

interface ReviewersSelectProps extends Pick<
  FilterableMultipleSelectProps,
  "align" | "applyOn" | "onValuesChange" | "render"
> {
  initialValues?: string[];
}

// People and teams, each drawn as an avatar, a login and a name, and found by
// either.
function ReviewersSelect({
  initialValues = ["user:ada"],
  onValuesChange,
  ...props
}: ReviewersSelectProps): ReactNode {
  const [values, setValues] = useState(initialValues);
  return (
    <View className="gap-xs">
      <FilterableSelect
        multiple
        aria-label="Reviewers"
        placeholder="No reviewer"
        filterPlaceholder="Filter people and teams"
        options={[
          {
            label: "Suggested",
            options: [
              { label: "ada", value: "user:ada", name: "Ada Lovelace" },
              { label: "ghopper", value: "user:ghopper", name: "Grace Hopper" },
            ],
          },
          {
            label: "Others",
            options: [
              { label: "linus", value: "user:linus", name: "Linus Torvalds" },
              {
                label: "margaret",
                value: "user:margaret",
                name: "Margaret Hamilton",
              },
            ],
          },
          {
            label: "Teams",
            options: [
              { label: "Checkout", value: "team:checkout", name: "3 members" },
            ],
          },
        ]}
        filterOption={({ label, name }, filter) =>
          `${label} ${name}`.toLowerCase().includes(filter.toLowerCase())
        }
        renderOption={({ label, value, name }) => (
          <>
            <Avatar
              size="sm"
              shape={value.startsWith("team:") ? "square" : "circle"}
              name={label}
            />
            <Text className="text-base">{label}</Text>
            <Text numberOfLines={1} className="shrink text-sm text-muted">
              {name}
            </Text>
          </>
        )}
        values={values}
        onValuesChange={(next) => {
          setValues(next);
          onValuesChange?.(next);
        }}
        {...props}
      />
      <Text className="font-mono text-xs text-muted">
        reviewers: {values.length === 0 ? "none" : values.join(" ")}
      </Text>
    </View>
  );
}

function ReviewersSection(
  props: Pick<ReviewersSelectProps, "onValuesChange">,
): ReactNode {
  return (
    <ReviewersSelect
      align="end"
      applyOn="close"
      render={(trigger) => (
        <View className="w-[320px] flex-row items-center justify-between">
          <Text className="font-heading-bold text-xl">Reviewers</Text>
          <IconButton
            {...trigger}
            size="sm"
            icon={<PencilSimpleRegularIcon />}
            aria-label="Edit the reviewers"
          />
        </View>
      )}
      {...props}
    />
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

      <Story.Section title="Multiple">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="none selected">
            <ReviewersSelect initialValues={[]} />
          </StoryGrid.Col>
          <StoryGrid.Col title="several selected">
            <ReviewersSelect initialValues={["user:ada", "team:checkout"]} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Opened by another pressable">
        <ReviewersSection />
      </Story.Section>

      <Story.Section title="Label truncation">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="end (default)">
            <View className="w-[240px]">
              <ChristophehurpeauRepositorySelect
                defaultValue="christophehurpeau/terraform-modules"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="middle">
            <View className="w-[240px]">
              <ChristophehurpeauRepositorySelect
                labelTruncation="middle"
                defaultValue="christophehurpeau/terraform-modules"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="start">
            <View className="w-[240px]">
              <ChristophehurpeauRepositorySelect
                labelTruncation="start"
                defaultValue="christophehurpeau/terraform-modules"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="none">
            <View className="w-[240px]">
              <ChristophehurpeauRepositorySelect
                labelTruncation="none"
                defaultValue="christophehurpeau/terraform-modules"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const FilterableSelectTestsStory: ThisStory = {
  name: "FilterableSelect Tests",
  parameters: { chromatic: { disableSnapshot: true } },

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
    finishAnimations();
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

    // The cursor skips a disabled match: on "le" the archived repository
    // comes first, and Enter would pick it.
    await userEvent.type(filter, "le");
    await expect(filter).toHaveAttribute(
      "aria-activedescendant",
      within(listbox).getByRole("option", {
        name: "christophehurpeau/terraform-modules",
      }).id,
    );
    // Enter on a disabled match alone picks nothing.
    await userEvent.clear(filter);
    await userEvent.type(filter, "legacy");
    await userEvent.keyboard("{Enter}");
    await expect(body.getByRole("dialog")).toBeInTheDocument();
    await expect(trigger).toHaveTextContent("christophehurpeau/billing");
    await userEvent.clear(filter);

    // A letter typed inside the filter stays where it was typed.
    await userEvent.type(filter, "wp");
    await userEvent.type(filter, "eb-a", {
      initialSelectionStart: 1,
      initialSelectionEnd: 1,
    });
    await expect(filter).toHaveValue("web-ap");
    await userEvent.clear(filter);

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

    // Pressing the trigger again closes the panel, as on a Menu.
    await userEvent.click(trigger);
    await body.findByRole("dialog");
    await userEvent.click(trigger);
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });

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

export const FilterableSelectGroupsStory: ThisStory = {
  name: "FilterableSelect Groups and Filter Action",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Grouped by status, with a New project action">
        <View className="min-h-[480px]">
          <ProjectPicker />
        </View>
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("combobox", { name: "Project" });
    await userEvent.click(trigger);
    const dialog = await body.findByRole("dialog", { name: "Project" });
    const filter = within(dialog).getByRole("combobox");
    const listbox = within(dialog).getByRole("listbox");
    await expect(within(listbox).getAllByRole("group")).toHaveLength(4);
    await expect(
      within(listbox).getByRole("option", { name: "Search v2" }),
    ).toHaveAttribute("aria-selected", "true");

    // A group stays titled while one of its options matches, and goes with
    // its last match; the cursor lands on the first match.
    await userEvent.type(filter, "dark");
    const spec = within(listbox).getByRole("group", { name: "Spec" });
    await expect(within(listbox).getAllByRole("group")).toEqual([spec]);
    await expect(filter).toHaveAttribute(
      "aria-activedescendant",
      within(spec).getByRole("option", { name: "Dark mode" }).id,
    );

    // With an action, Tab moves on to it rather than dismissing the panel,
    // Shift+Tab comes back, and Tab past the action dismisses the panel.
    const action = within(dialog).getByRole("button", { name: "New project" });
    await userEvent.tab();
    await expect(action).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(filter).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    await expect(trigger).toHaveFocus();

    // Pressing it closes the panel and hands it the filter: here, a new
    // project in the backlog, picked at once.
    await userEvent.click(trigger);
    const reopened = await body.findByRole("dialog", { name: "Project" });
    await userEvent.type(within(reopened).getByRole("combobox"), "Billing");
    await expect(within(reopened).getByRole("status")).toHaveTextContent(
      "No project matches",
    );
    await userEvent.click(
      within(reopened).getByRole("button", { name: "New project" }),
    );
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    await expect(trigger).toHaveTextContent("Billing");
    await expect(canvas.getByText("project: Billing")).toBeInTheDocument();
  },
};

const filterSpies = { onChange: fn(), onClose: fn() };

export const FilterableSelectMultipleTestsStory: ThisStory = {
  name: "FilterableSelect Multiple Tests",
  parameters: { chromatic: { disableSnapshot: true } },

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Applied at each press">
        <ReviewersSelect onValuesChange={filterSpies.onChange} />
      </Story.Section>
      <Story.Section title="Applied as the panel closes">
        <ReviewersSection onValuesChange={filterSpies.onClose} />
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    filterSpies.onChange.mockClear();
    filterSpies.onClose.mockClear();
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const closed = async (): Promise<void> => {
      await waitFor(async () => {
        await expect(body.queryByRole("dialog")).toBe(null);
      });
    };

    // A press checks an option and leaves the panel open, the filter focused
    // and the cursor on that option.
    const field = canvas.getByRole("combobox", { name: "Reviewers" });
    await expect(field).toHaveTextContent("ada");
    await userEvent.click(field);
    const dialog = await body.findByRole("dialog", { name: "Reviewers" });
    const filter = within(dialog).getByRole("combobox");
    await expect(within(dialog).getByRole("listbox")).toHaveAttribute(
      "aria-multiselectable",
      "true",
    );
    const linus = within(dialog).getByRole("option", { name: "linus" });
    await expect(linus).toHaveAttribute("aria-selected", "false");
    await userEvent.click(linus);
    await expect(linus).toHaveAttribute("aria-selected", "true");
    await expect(filter).toHaveFocus();
    await expect(filter).toHaveAttribute("aria-activedescendant", linus.id);
    await expect(filterSpies.onChange).toHaveBeenLastCalledWith([
      "user:ada",
      "user:linus",
    ]);
    await expect(field).toHaveTextContent("ada, linus");

    // The same option again unchecks it.
    await userEvent.keyboard("{Enter}");
    await expect(linus).toHaveAttribute("aria-selected", "false");
    await expect(filterSpies.onChange).toHaveBeenLastCalledWith(["user:ada"]);

    // The filter reads the whole option, not its label alone. Escape closes
    // without undoing what was applied.
    await userEvent.type(filter, "hopper");
    await expect(within(dialog).getAllByRole("option")).toHaveLength(1);
    await userEvent.keyboard("{Enter}{Escape}");
    await closed();
    await expect(field).toHaveTextContent("ada, ghopper");
    await expect(filterSpies.onChange).toHaveBeenCalledTimes(3);

    // On close: nothing is applied while the panel is open, and Escape
    // discards it.
    const edit = canvas.getByRole("button", { name: "Edit the reviewers" });
    await userEvent.click(edit);
    await expect(edit).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(await body.findByRole("option", { name: "linus" }));
    await expect(body.getByRole("option", { name: "linus" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.keyboard("{Escape}");
    await closed();
    await expect(edit).toHaveFocus();
    await expect(filterSpies.onClose).not.toHaveBeenCalled();

    // Reopened on the applied values; a press beside the panel applies the
    // changes, in one call.
    await userEvent.click(edit);
    await expect(
      await body.findByRole("option", { name: "linus" }),
    ).toHaveAttribute("aria-selected", "false");
    await userEvent.click(body.getByRole("option", { name: "Checkout" }));
    await userEvent.click(body.getByRole("option", { name: "ada" }));
    await userEvent.click(canvas.getByText("Applied at each press"));
    await closed();
    await expect(filterSpies.onClose).toHaveBeenCalledTimes(1);
    await expect(filterSpies.onClose).toHaveBeenLastCalledWith([
      "team:checkout",
    ]);

    // So does the trigger. Back to the applied values, there is nothing to
    // apply.
    await userEvent.click(edit);
    await userEvent.click(await body.findByRole("option", { name: "linus" }));
    await userEvent.click(edit);
    await closed();
    await expect(filterSpies.onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(edit);
    await userEvent.click(await body.findByRole("option", { name: "ada" }));
    await userEvent.click(body.getByRole("option", { name: "ada" }));
    await userEvent.click(edit);
    await closed();
    await expect(filterSpies.onClose).toHaveBeenCalledTimes(2);
  },
};

export const FilterableSelectOpenPanelMultipleStory: ThisStory = {
  name: "FilterableSelect Open Panel Multiple",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="People and teams, from an edit button">
        <View className="min-h-[480px]">
          <ReviewersSection />
        </View>
      </Story.Section>
    </Story>
  ),

  // Ends with the panel open, two options checked.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      canvas.getByRole("button", { name: "Edit the reviewers" }),
    );
    await userEvent.click(await body.findByRole("option", { name: "linus" }));
    await expect(body.getAllByRole("option", { selected: true })).toHaveLength(
      2,
    );
  },
};

export const FilterableSelectOpenPanelGroupsStory: ThisStory = {
  name: "FilterableSelect Open Panel Groups",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Grouped by status, with a New project action">
        <View className="min-h-[480px]">
          <ProjectPicker />
        </View>
      </Story.Section>
    </Story>
  ),

  // Ends with the panel open on every group, the filter action beside the
  // filter.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("combobox", { name: "Project" }));
    const dialog = await body.findByRole("dialog", { name: "Project" });
    await expect(within(dialog).getAllByRole("group")).toHaveLength(4);
    await expect(
      within(dialog).getByRole("button", { name: "New project" }),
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

export const FilterableSelectLabelTruncationStory: ThisStory = {
  name: "FilterableSelect Label Truncation",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Middle, start and none, the middle panel open">
        <View className="min-h-[480px] gap-xs">
          <View className="w-[240px]">
            <ChristophehurpeauRepositorySelect
              aria-label="Middle"
              labelTruncation="middle"
              defaultValue="christophehurpeau/terraform-modules"
              onValueChange={fn()}
            />
          </View>
          <View className="w-[240px]">
            <ChristophehurpeauRepositorySelect
              aria-label="Start"
              labelTruncation="start"
              defaultValue="christophehurpeau/terraform-modules"
              onValueChange={fn()}
            />
          </View>
          <View className="w-[240px]">
            <ChristophehurpeauRepositorySelect
              aria-label="None"
              labelTruncation="none"
              defaultValue="christophehurpeau/terraform-modules"
              onValueChange={fn()}
            />
          </View>
        </View>
      </Story.Section>
    </Story>
  ),

  // Ends with the `middle` panel open: its rows keep the end of each name.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const label = "christophehurpeau/terraform-modules";

    // Cut, the value is whole in the text content, so the trigger still
    // reports it.
    const middle = canvas.getByRole("combobox", { name: "Middle" });
    const start = canvas.getByRole("combobox", { name: "Start" });
    const none = canvas.getByRole("combobox", { name: "None" });
    await expect(middle).toHaveTextContent(label);
    await expect(start).toHaveTextContent(label);

    // `start` cuts the left edge: its line runs right to left.
    const startLine = within(start).getByText(label).parentElement;
    await expect(startLine && getComputedStyle(startLine).direction).toBe(
      "rtl",
    );
    await expect(
      startLine && startLine.scrollWidth > startLine.clientWidth,
    ).toBe(true);

    // `none` wraps: the trigger grows past a control's height.
    await expect(none.getBoundingClientRect().height).toBeGreaterThan(
      middle.getBoundingClientRect().height,
    );

    // `middle` keeps both ends around a single ellipsis, on the trigger and
    // on a row too long for the panel, and leaves a row that fits whole. The
    // option is still named after the whole label (queried above).
    const keepsBothEnds = (shown: string | null): boolean =>
      shown !== null &&
      shown.startsWith("christo") &&
      shown.includes("…") &&
      shown.endsWith("modules");
    const shownOnTrigger = within(middle).getByText(/…/);
    await expect(keepsBothEnds(shownOnTrigger.textContent)).toBe(true);
    // Cut to fit: CSS has nothing left to cut with a second ellipsis.
    const middleLine = shownOnTrigger.parentElement;
    await expect(
      middleLine && middleLine.scrollWidth <= middleLine.clientWidth,
    ).toBe(true);
    await userEvent.click(middle);
    const dialog = await body.findByRole("dialog", { name: "Middle" });
    const row = within(dialog).getByRole("option", { name: label });
    await expect(keepsBothEnds(within(row).getByText(/…/).textContent)).toBe(
      true,
    );
    await expect(
      within(
        within(dialog).getByRole("option", {
          name: "christophehurpeau/search",
        }),
      ).queryByText(/…/),
    ).toBe(null);
  },
};

export const FilterableSelectOpenPanelValueStory: ThisStory = {
  name: "FilterableSelect Open Panel Value",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Opened on its value">
        <View className="min-h-[480px]">
          <ChristophehurpeauRepositorySelect
            aria-label="Repository"
            defaultValue="christophehurpeau/billing"
            onValueChange={fn()}
          />
        </View>
      </Story.Section>
    </Story>
  ),

  // Ends open: the current value checked and under the cursor, the archived
  // repository below it disabled.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("combobox", { name: "Repository" }));
    const dialog = await body.findByRole("dialog", { name: "Repository" });
    const value = within(dialog).getByRole("option", {
      name: "christophehurpeau/billing",
    });
    await expect(value).toHaveAttribute("aria-selected", "true");
    await expect(within(dialog).getByRole("combobox")).toHaveAttribute(
      "aria-activedescendant",
      value.id,
    );
    await expect(
      within(dialog).getByRole("option", {
        name: "christophehurpeau/billing-legacy (archived)",
      }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};

export const FilterableSelectOpenPanelEmptyStory: ThisStory = {
  name: "FilterableSelect Open Panel Empty",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="A custom filter matching nothing">
        <View className="min-h-[320px]">
          <ChristophehurpeauRepositorySelect
            aria-label="Repository"
            filterPlaceholder="Repository name starts with…"
            emptyLabel="No repository matches"
            filterOption={(option, filter) =>
              option.value
                .slice(option.value.indexOf("/") + 1)
                .startsWith(filter.toLowerCase())
            }
            onValueChange={fn()}
          />
        </View>
      </Story.Section>
    </Story>
  ),

  // Ends open on the empty state: "app" is in three names, but starts none.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("combobox", { name: "Repository" }));
    const dialog = await body.findByRole("dialog", { name: "Repository" });
    const filter = within(dialog).getByRole("combobox");
    await expect(filter).toHaveAttribute(
      "placeholder",
      "Repository name starts with…",
    );
    await userEvent.type(filter, "web");
    await expect(within(dialog).getAllByRole("option")).toHaveLength(2);
    await userEvent.clear(filter);
    await userEvent.type(filter, "app");
    await expect(within(dialog).getByRole("status")).toHaveTextContent(
      "No repository matches",
    );
    await expect(within(dialog).queryAllByRole("option")).toHaveLength(0);
  },
};
