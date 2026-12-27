import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckCircleRegularIcon } from "alouette-icons/phosphor-icons/CheckCircle";
import { CircleHalfRegularIcon } from "alouette-icons/phosphor-icons/CircleHalf";
import { type ReactNode, useState } from "react";
import { DensityScope } from "../containers/DensityScope";
import { Avatar } from "../data/Avatar";
import { FormItem } from "../forms/FormItem";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import {
  Listbox,
  type ListboxProps,
  type MultipleListboxProps,
} from "./Listbox";

// The controls drive the single-value form.
type ThisStory = StoryObj<ListboxProps>;

function SettingsListbox(props: Omit<ListboxProps, "options">): ReactNode {
  return (
    <Listbox
      aria-label="Settings"
      options={[
        { label: "General", value: "general" },
        { label: "Members", value: "members" },
        { label: "Billing (owners only)", value: "billing", disabled: true },
        { label: "Notifications", value: "notifications" },
        { label: "Webhooks", value: "webhooks" },
      ]}
      {...props}
    />
  );
}

function ProjectListbox(props: Omit<ListboxProps, "options">): ReactNode {
  return (
    <Listbox
      aria-label="Project"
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
          label: "Backlog",
          options: [
            { label: "Audit log", value: "audit-log" },
            { label: "SSO", value: "sso" },
          ],
        },
      ]}
      {...props}
    />
  );
}

function MembersListbox(
  props: Omit<MultipleListboxProps, "multiple" | "options">,
): ReactNode {
  return (
    <Listbox
      multiple
      aria-label="Members"
      options={[
        { label: "Ada Lovelace", value: "ada" },
        { label: "Alan Turing", value: "alan" },
        { label: "Grace Hopper", value: "grace" },
        { label: "Linus Torvalds (left)", value: "linus", disabled: true },
        { label: "Margaret Hamilton", value: "margaret" },
      ]}
      {...props}
    />
  );
}

// An option carrying more than its label, drawn by `renderOption`.
function MembersWithRoleListbox(): ReactNode {
  return (
    <Listbox
      multiple
      aria-label="Reviewers"
      options={[
        { label: "Ada Lovelace", value: "ada", role: "Maintainer" },
        { label: "Grace Hopper", value: "grace", role: "Reviewer" },
        { label: "Margaret Hamilton", value: "margaret", role: "Reviewer" },
      ]}
      renderOption={({ label, role }) => (
        <>
          <Avatar size="sm" name={label} />
          <Text numberOfLines={1} className="shrink">
            {label}
          </Text>
          <Text className="text-sm text-muted">{role}</Text>
        </>
      )}
      defaultValues={["grace"]}
      onValuesChange={fn()}
    />
  );
}

// Long enough to scroll.
function RepositoryListbox(props: Omit<ListboxProps, "options">): ReactNode {
  return (
    <Listbox
      aria-label="Repository"
      className="max-h-[240px]"
      options={[
        {
          label: "alouette",
          options: [
            { label: "alouette/api-gateway", value: "alouette/api-gateway" },
            { label: "alouette/billing", value: "alouette/billing" },
            { label: "alouette/design", value: "alouette/design" },
            { label: "alouette/docs", value: "alouette/docs" },
            { label: "alouette/search", value: "alouette/search" },
          ],
        },
        {
          label: "octo-org",
          options: [
            { label: "octo-org/infra", value: "octo-org/infra" },
            { label: "octo-org/mobile", value: "octo-org/mobile" },
            { label: "octo-org/telemetry", value: "octo-org/telemetry" },
            { label: "octo-org/web-app", value: "octo-org/web-app" },
          ],
        },
      ]}
      {...props}
    />
  );
}

function LongLabelsListbox(props: Omit<ListboxProps, "options">): ReactNode {
  return (
    <Listbox
      aria-label="Long repository"
      options={[
        { label: "alouette/docs", value: "docs" },
        {
          label:
            "alouette/continuous-integration-and-deployment-workflows-for-mobile",
          value: "workflows",
        },
        {
          label:
            "octo-org/continuous-integration-and-deployment-workflows-for-web",
          value: "octo-workflows",
        },
      ]}
      defaultValue="workflows"
      onValueChange={fn()}
      {...props}
    />
  );
}

function RequiredMembersField(): ReactNode {
  const [members, setMembers] = useState<string[]>([]);
  const isEmpty = members.length === 0;
  return (
    <FormItem
      required
      isRequiredError
      label="Team"
      details="They are notified of each release."
      error={isEmpty ? "Pick at least one member." : undefined}
      render={({ labelId, describedBy, invalid, required }) => (
        <MembersListbox
          aria-label={undefined}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-required={required}
          invalid={invalid}
          values={members}
          onValuesChange={setMembers}
        />
      )}
    />
  );
}

export default {
  title: "alouette/Inputs/Listbox",
  component: Listbox,
  parameters: {
    componentSubtitle:
      "The options of a Select always in view: a long or scrolling list to pick one value from, or several.",
  },
  argTypes: {
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
} satisfies Meta<typeof Listbox>;

export const ListboxPreviewStory: ThisStory = {
  name: "Listbox Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { defaultValue: "members" },
  render: (args) => <SettingsListbox onValueChange={fn()} {...args} />,
};

export const ListboxVariantsStory: ThisStory = {
  name: "Listbox Variants",
  render: () => (
    <Story>
      <Story.Section title="Selection">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="single">
            <View className="w-[320px]">
              <SettingsListbox defaultValue="members" onValueChange={fn()} />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="multiple">
            <View className="w-[320px]">
              <MembersListbox
                defaultValues={["ada", "margaret"]}
                onValuesChange={fn()}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="custom rows">
            <View className="w-[320px]">
              <MembersWithRoleListbox />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Groups and scrolling">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="as tall as its options">
            <View className="w-[320px]">
              <ProjectListbox defaultValue="search" onValueChange={fn()} />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="max-h-[240px]">
            <View className="w-[320px]">
              <RepositoryListbox
                defaultValue="alouette/billing"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="States">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="disabled">
            <View className="w-[320px]">
              <SettingsListbox
                disabled
                defaultValue="members"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled, multiple">
            <View className="w-[320px]">
              <MembersListbox
                disabled
                defaultValues={["ada"]}
                onValuesChange={fn()}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="invalid, in a FormItem">
            <View className="w-[320px]">
              <RequiredMembersField />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Long labels">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="end (default)">
            <View className="w-[320px]">
              <LongLabelsListbox />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="middle">
            <View className="w-[320px]">
              <LongLabelsListbox labelTruncation="middle" />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="none">
            <View className="w-[320px]">
              <LongLabelsListbox labelTruncation="none" />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <StoryGrid.Row flexWrap>
            <StoryGrid.Col title="single">
              <View className="w-[320px]">
                <SettingsListbox defaultValue="members" onValueChange={fn()} />
              </View>
            </StoryGrid.Col>
            <StoryGrid.Col title="multiple">
              <View className="w-[320px]">
                <MembersListbox defaultValues={["ada"]} onValuesChange={fn()} />
              </View>
            </StoryGrid.Col>
          </StoryGrid.Row>
        </DensityScope>
      </Story.Section>

      <Story.Section title="Accents">
        <StoryGrid.Row flexWrap>
          {neutralAndAccents.map((accent) => (
            <StoryGrid.Col key={accent} title={accent}>
              <View className="w-[320px]">
                <Listbox
                  accent={accent}
                  aria-label={`Range, ${accent}`}
                  options={[
                    { label: "Day", value: "day" },
                    { label: "Week", value: "week" },
                  ]}
                  defaultValue="week"
                  onValueChange={fn()}
                />
              </View>
            </StoryGrid.Col>
          ))}
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

const onSettingChange = fn();

export const ListboxTestsStory: ThisStory = {
  name: "Listbox Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Single">
        <SettingsListbox
          defaultValue="members"
          onValueChange={onSettingChange}
        />
      </Story.Section>
      <Story.Section title="Disabled">
        <SettingsListbox
          disabled
          aria-label="Disabled settings"
          defaultValue="members"
          onValueChange={onSettingChange}
        />
      </Story.Section>
      <Story.Section title="Invalid until a member is picked">
        <RequiredMembersField />
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    onSettingChange.mockClear();

    const listbox = canvas.getByRole("listbox", { name: "Settings" });
    const option = (name: string): HTMLElement =>
      within(listbox).getByRole("option", { name });
    const expectCursor = async (name: string): Promise<void> => {
      await waitFor(async () => {
        await expect(listbox).toHaveAttribute(
          "aria-activedescendant",
          option(name).id,
        );
      });
    };
    const transparent = "rgba(0, 0, 0, 0)";
    const ground = (element: HTMLElement): string =>
      getComputedStyle(element).backgroundColor;

    await expect(listbox).not.toHaveAttribute("aria-multiselectable");
    await expect(option("Members")).toHaveAttribute("aria-selected", "true");
    await expect(option("General")).toHaveAttribute("aria-selected", "false");
    await expect(option("Billing (owners only)")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    for (const row of within(listbox).getAllByRole("option")) {
      await expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        44,
      );
    }

    // The keyboard comes in on the selected option, painted, and the list
    // keeps the focus.
    await userEvent.tab();
    await expect(listbox).toHaveFocus();
    await expectCursor("Members");
    await expect(ground(option("Members"))).not.toBe(transparent);

    // The arrows skip the disabled option and stop at the ends, selecting
    // nothing.
    await userEvent.keyboard("{ArrowDown}");
    await expectCursor("Notifications");
    await expect(ground(option("Members"))).toBe(transparent);
    await userEvent.keyboard("{End}");
    await expectCursor("Webhooks");
    await userEvent.keyboard("{ArrowDown}");
    await expectCursor("Webhooks");
    await userEvent.keyboard("{Home}");
    await expectCursor("General");
    await userEvent.keyboard("{ArrowUp}");
    await expectCursor("General");
    await userEvent.keyboard("{PageDown}");
    await expectCursor("Webhooks");
    await userEvent.keyboard("{PageUp}");
    await expectCursor("General");
    await userEvent.keyboard("not");
    await expectCursor("Notifications");
    await expect(onSettingChange).not.toHaveBeenCalled();
    await expect(option("Members")).toHaveAttribute("aria-selected", "true");

    // Enter and Space select.
    await userEvent.keyboard("{Enter}");
    await expect(onSettingChange).toHaveBeenLastCalledWith("notifications");
    await expect(option("Notifications")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(option("Members")).toHaveAttribute("aria-selected", "false");
    await userEvent.keyboard("{Home} ");
    await expect(onSettingChange).toHaveBeenLastCalledWith("general");

    // A press selects too, leaves the focus on the list, and the keyboard goes
    // on from there.
    await userEvent.click(option("Webhooks"));
    await expect(onSettingChange).toHaveBeenLastCalledWith("webhooks");
    await expect(listbox).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expectCursor("Notifications");
    await expect(ground(option("Webhooks"))).toBe(transparent);

    // The pointer paints the option it is over, one at a time, and leaves
    // nothing lit behind it once it was the last to act.
    await userEvent.click(option("Webhooks"));
    await userEvent.hover(option("General"));
    await expect(ground(option("General"))).not.toBe(transparent);
    await expect(ground(option("Webhooks"))).toBe(transparent);
    await userEvent.unhover(listbox);
    await expect(ground(option("General"))).toBe(transparent);

    // A press on a disabled option does nothing.
    onSettingChange.mockClear();
    await userEvent.click(option("Billing (owners only)"), {
      pointerEventsCheck: 0,
    });
    await expect(onSettingChange).not.toHaveBeenCalled();

    // One Tab stop per list, and none for a disabled one: Tab goes on to the
    // next enabled list.
    listbox.focus();
    await userEvent.tab();
    const members = canvas.getByRole("listbox", { name: "Team" });
    await expect(members).toHaveFocus();
    const disabled = canvas.getByRole("listbox", { name: "Disabled settings" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await expect(disabled).toHaveAttribute("tabindex", "-1");
    await userEvent.click(
      within(disabled).getByRole("option", { name: "General" }),
      { pointerEventsCheck: 0 },
    );
    await expect(onSettingChange).not.toHaveBeenCalled();

    // The state of the form item, on a multiple list.
    await expect(members).toHaveAttribute("aria-invalid", "true");
    await expect(members).toHaveAttribute("aria-required", "true");
    await expect(members).toHaveAccessibleDescription(
      "They are notified of each release. Pick at least one member.",
    );
    await userEvent.click(
      within(members).getByRole("option", { name: "Ada Lovelace" }),
    );
    await expect(members).toHaveAttribute("aria-invalid", "false");
    // The list was not remounted as its accent changed.
    await expect(members).toHaveFocus();
  },
};

const onMembersChange = fn();

export const ListboxMultipleTestsStory: ThisStory = {
  name: "Listbox Multiple Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Multiple">
        <MembersListbox
          defaultValues={["alan"]}
          onValuesChange={onMembersChange}
        />
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    onMembersChange.mockClear();

    const listbox = canvas.getByRole("listbox", { name: "Members" });
    const selectedNames = (): (string | null)[] =>
      within(listbox)
        .getAllByRole("option")
        .filter((option) => option.getAttribute("aria-selected") === "true")
        .map((option) => option.textContent);
    await expect(listbox).toHaveAttribute("aria-multiselectable", "true");
    await expect(selectedNames()).toEqual(["Alan Turing"]);

    // A press toggles.
    const ada = within(listbox).getByRole("option", { name: "Ada Lovelace" });
    await userEvent.click(ada);
    await expect(onMembersChange).toHaveBeenLastCalledWith(["alan", "ada"]);
    await userEvent.click(ada);
    await expect(onMembersChange).toHaveBeenLastCalledWith(["alan"]);

    // Space toggles the option under the cursor.
    await userEvent.keyboard("{ArrowDown} ");
    await expect(selectedNames()).toEqual([]);
    await userEvent.keyboard(" ");
    await expect(selectedNames()).toEqual(["Alan Turing"]);

    // Shift and an arrow toggles the option it moves to, over the disabled one.
    await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
    await expect(selectedNames()).toEqual([
      "Alan Turing",
      "Grace Hopper",
      "Margaret Hamilton",
    ]);
    onMembersChange.mockClear();
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    await expect(onMembersChange).not.toHaveBeenCalled();

    // Ctrl + A selects every enabled option, then none.
    await userEvent.keyboard("{Control>}a{/Control}");
    await expect(selectedNames()).toEqual([
      "Ada Lovelace",
      "Alan Turing",
      "Grace Hopper",
      "Margaret Hamilton",
    ]);
    await userEvent.keyboard("{Control>}a{/Control}");
    await expect(selectedNames()).toEqual([]);
  },
};

export const ListboxKeyboardCursorStory: ThisStory = {
  name: "Listbox Keyboard Cursor",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Scrolled to the option under the cursor">
        <View className="w-[320px]">
          <RepositoryListbox
            defaultValue="alouette/billing"
            onValueChange={fn()}
          />
        </View>
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const listbox = canvas.getByRole("listbox", { name: "Repository" });
    const expectInView = async (element: HTMLElement): Promise<void> => {
      const frame = listbox.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      await expect(box.top).toBeGreaterThanOrEqual(frame.top);
      await expect(box.bottom).toBeLessThanOrEqual(frame.bottom);
    };

    await expect(listbox.getBoundingClientRect().height).toBe(240);
    await userEvent.tab();
    await expect(listbox).toHaveFocus();
    const last = within(listbox).getByRole("option", {
      name: "octo-org/web-app",
    });
    await expect(last.getBoundingClientRect().top).toBeGreaterThan(
      listbox.getBoundingClientRect().bottom,
    );
    await userEvent.keyboard("{End}");
    await expectInView(last);

    // The first option of a group brings its header along.
    await userEvent.keyboard("{Home}");
    await expectInView(within(listbox).getByText("alouette"));

    // The rows scrolling are not a second Tab stop.
    await userEvent.tab();
    await expect(listbox.contains(document.activeElement)).toBe(false);
    await userEvent.tab({ shift: true });
    await expect(listbox).toHaveFocus();
    await userEvent.keyboard("octo-org/m");
    await expect(listbox).toHaveAttribute(
      "aria-activedescendant",
      within(listbox).getByRole("option", { name: "octo-org/mobile" }).id,
    );
    await expectInView(
      within(listbox).getByRole("option", { name: "octo-org/mobile" }),
    );
  },
};
