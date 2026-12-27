import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckCircleRegularIcon } from "alouette-icons/phosphor-icons/CheckCircle";
import { CircleHalfRegularIcon } from "alouette-icons/phosphor-icons/CircleHalf";
import { FileTextRegularIcon } from "alouette-icons/phosphor-icons/FileText";
import { MapPinRegularIcon } from "alouette-icons/phosphor-icons/MapPin";
import type { ReactNode } from "react";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { finishAnimations } from "../story-components/finishAnimations";
import { Select } from "./Select";
import type { SelectProps } from "./Select.shared";

type ThisStory = StoryObj<typeof Select>;

// Presentational wrapper holding the demo options inline, so stories stay
// markup-driven and forward only the props under test.
function FruitSelect(props: Omit<SelectProps, "options">): ReactNode {
  return (
    <Select
      options={[
        { label: "Apple", value: "apple" },
        { label: "Banana", value: "banana" },
        { label: "Cherry", value: "cherry" },
        { label: "Durian (sold out)", value: "durian", disabled: true },
        { label: "Elderberry", value: "elderberry" },
      ]}
      {...props}
    />
  );
}

// A project per status: groups with and without an icon or an accent, between
// two ungrouped options.
function ProjectSelect(props: Omit<SelectProps, "options">): ReactNode {
  return (
    <Select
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
          options: [
            { label: "Dark mode", value: "dark-mode" },
            {
              label: "Offline sync (on hold)",
              value: "offline",
              disabled: true,
            },
          ],
        },
        {
          label: "Backlog",
          options: [
            { label: "Audit log", value: "audit-log" },
            { label: "SSO", value: "sso" },
          ],
        },
        { label: "Other", value: "other" },
      ]}
      {...props}
    />
  );
}

// Options far longer than the shortest one, to size the menu against a trigger
// showing that shortest one.
function FrequencySelect(props: Omit<SelectProps, "options">): ReactNode {
  return (
    <Select
      options={[
        { label: "Off", value: "off" },
        { label: "Weekly", value: "weekly" },
        { label: "Every 2 weeks", value: "every-2-weeks" },
        { label: "Monthly", value: "monthly" },
      ]}
      {...props}
    />
  );
}

export default {
  title: "alouette/Inputs/Select",
  component: Select,
  parameters: {
    componentSubtitle:
      "Accessible select: a select-only combobox opening a listbox panel, anchored under it on web and an overlay on iOS/Android.",
  },
  argTypes: {
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Select>;

export const PreviewSelectStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { placeholder: "Pick a fruit..." },
  render: (args) => <FruitSelect onValueChange={fn()} {...args} />,
};

export const Variants: ThisStory = {
  render: () => (
    <Story>
      <Story.Section title="Variants">
        {neutralAndAccents.map((accent) => (
          <Story.SubSection
            key={accent}
            withSurface
            title={accent}
            accent={accent}
          >
            <StoryGrid.Row flexWrap>
              <StoryGrid.Col title="placeholder">
                <FruitSelect
                  accent={accent}
                  placeholder="Pick a fruit..."
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="value">
                <FruitSelect
                  accent={accent}
                  defaultValue="banana"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="disabled (placeholder)">
                <FruitSelect
                  disabled
                  accent={accent}
                  placeholder="Pick a fruit..."
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="disabled (value)">
                <FruitSelect
                  disabled
                  accent={accent}
                  defaultValue="banana"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="invalid">
                <FruitSelect
                  invalid
                  accent={accent}
                  placeholder="Pick a fruit..."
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
                <FruitSelect
                  accent={accent}
                  variant="tonal"
                  placeholder="Pick a fruit..."
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="value">
                <FruitSelect
                  accent={accent}
                  variant="tonal"
                  defaultValue="banana"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="icon">
                <FruitSelect
                  accent={accent}
                  variant="tonal"
                  icon={<MapPinRegularIcon />}
                  defaultValue="banana"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="disabled">
                <FruitSelect
                  disabled
                  accent={accent}
                  variant="tonal"
                  defaultValue="banana"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
            </StoryGrid.Row>
          </Story.SubSection>
        ))}
      </Story.Section>

      <Story.Section title="Leading icon">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="placeholder">
            <FruitSelect
              icon={<MapPinRegularIcon />}
              placeholder="Pick a fruit..."
              onValueChange={fn()}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="value">
            <FruitSelect
              icon={<MapPinRegularIcon />}
              defaultValue="banana"
              onValueChange={fn()}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled">
            <FruitSelect
              disabled
              icon={<MapPinRegularIcon />}
              defaultValue="banana"
              onValueChange={fn()}
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Label truncation">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="end (default)">
            <View className="w-[150px]">
              <FruitSelect defaultValue="durian" onValueChange={fn()} />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="middle">
            <View className="w-[150px]">
              <FruitSelect
                labelTruncation="middle"
                defaultValue="durian"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="start">
            <View className="w-[150px]">
              <FruitSelect
                labelTruncation="start"
                defaultValue="durian"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="none">
            <View className="w-[150px]">
              <FruitSelect
                labelTruncation="none"
                defaultValue="durian"
                onValueChange={fn()}
              />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Edge Cases">
        <Story.SubSection title="Long label">
          <FruitSelect
            defaultValue="durian"
            placeholder="Pick a fruit with a very very very long placeholder label"
            onValueChange={fn()}
          />
        </Story.SubSection>
      </Story.Section>
    </Story>
  ),
};

export const GroupsStory: ThisStory = {
  name: "Select Groups",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Titled sections, with an optional icon and accent">
        <View className="min-h-[520px]">
          <ProjectSelect
            aria-label="Project"
            defaultValue="search"
            onValueChange={fn()}
          />
        </View>
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const select = canvas.getByRole("combobox", { name: "Project" });
    await userEvent.click(select);
    const listbox = await body.findByRole("listbox");

    // Each group is named by its header, which is not an option.
    const groups = within(listbox).getAllByRole("group");
    await expect(groups).toHaveLength(4);
    const inProgress = within(listbox).getByRole("group", {
      name: "In Progress",
    });
    await expect(
      within(inProgress)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Checkout redesign", "Search v2"]);
    await expect(within(listbox).getAllByRole("option")).toHaveLength(9);
    await expect(
      within(listbox).queryByRole("option", { name: "In Progress" }),
    ).toBe(null);

    // An accented header takes its accent's ink, a plain one stays muted.
    const accentedHeader = within(inProgress).getByText("In Progress");
    const plainHeader = within(
      within(listbox).getByRole("group", { name: "Backlog" }),
    ).getByText("Backlog");
    await expect(getComputedStyle(accentedHeader).color).not.toBe(
      getComputedStyle(plainHeader).color,
    );

    // A header sits further from the row above than from its first
    // option, text to text.
    const above = within(listbox)
      .getByText("Search v2")
      .getBoundingClientRect();
    const header = within(listbox)
      .getByText("Ready for Dev")
      .getBoundingClientRect();
    const below = within(listbox)
      .getByText("Invoices export")
      .getBoundingClientRect();
    await expect(header.top - above.bottom).toBeGreaterThanOrEqual(
      1.5 * (below.top - header.bottom),
    );

    // The keyboard walks the options across groups, never a header.
    await userEvent.keyboard("{Home}");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(async () => {
      await expect(body.queryByRole("listbox")).toBe(null);
    });
    await expect(select).toHaveTextContent("Checkout redesign");

    // Ends open, for the capture.
    await userEvent.click(select);
    await body.findByRole("listbox");
  },
};

export const MenuWidthStory: ThisStory = {
  name: "Select Menu Width",

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Menu wider than a short value">
        <View className="min-h-[280px] items-start">
          <FrequencySelect
            aria-label="Frequency"
            variant="tonal"
            defaultValue="off"
            onValueChange={fn()}
          />
        </View>
      </Story.Section>
      <Story.Section title="Menu as wide as a wide trigger">
        <View className="w-[360px]">
          <FrequencySelect
            aria-label="Wide frequency"
            defaultValue="off"
            onValueChange={fn()}
          />
        </View>
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    // The menu's surface is the listbox's parent. It is as wide as a trigger
    // wider than its options.
    const wide = canvas.getByRole("combobox", { name: "Wide frequency" });
    await userEvent.click(wide);
    const wideListbox = await body.findByRole("listbox");
    finishAnimations();
    await expect(
      wideListbox.parentElement?.getBoundingClientRect().width,
    ).toBeCloseTo(wide.getBoundingClientRect().width, 0);
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(body.queryByRole("listbox")).toBe(null);
    });

    // Wider than a short trigger, so no option is cut off. Ends open, for the
    // capture.
    const short = canvas.getByRole("combobox", { name: "Frequency" });
    await userEvent.click(short);
    const listbox = await body.findByRole("listbox");
    await expect(
      listbox.parentElement?.getBoundingClientRect().width,
    ).toBeGreaterThan(short.getBoundingClientRect().width);
    for (const label of ["Off", "Weekly", "Every 2 weeks", "Monthly"]) {
      const text = within(listbox).getByText(label);
      await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
    }
  },
};

export const Tests: StoryObj<typeof Select> = {
  name: "Select Tests",
  parameters: { chromatic: { disableSnapshot: true } },

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Accessibility">
        <FruitSelect
          aria-label="Fruit"
          defaultValue="banana"
          onValueChange={fn()}
        />
      </Story.Section>
      <Story.Section title="Disabled">
        <FruitSelect
          disabled
          aria-label="Disabled fruit"
          defaultValue="banana"
          onValueChange={fn()}
        />
      </Story.Section>
      <Story.Section title="Tonal">
        <FruitSelect
          aria-label="Tonal fruit"
          variant="tonal"
          icon={<MapPinRegularIcon />}
          defaultValue="banana"
          onValueChange={fn()}
        />
      </Story.Section>
      <Story.Section title="Invalid">
        <FruitSelect
          invalid
          aria-label="Invalid fruit"
          placeholder="Pick a fruit..."
          onValueChange={fn()}
        />
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const body = within(canvasElement.ownerDocument.body);

    // A select-only combobox showing its current choice.
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(select).toHaveTextContent("Banana");
    await expect(select).toHaveAttribute("aria-expanded", "false");

    // Pressing it opens the listbox in a panel under it, as wide as it is.
    await userEvent.click(select);
    const listbox = await body.findByRole("listbox");
    await expect(select).toHaveAttribute("aria-expanded", "true");
    finishAnimations();
    const caret = select.lastElementChild;
    if (!caret) throw new Error("expected a caret in the trigger");
    await expect(getComputedStyle(caret).rotate).toBe("180deg");

    await expect(
      within(listbox).getByRole("option", { name: "Banana" }),
    ).toHaveAttribute("aria-selected", "true");
    const durian = within(listbox).getByRole("option", {
      name: "Durian (sold out)",
    });
    await expect(durian).toHaveAttribute("aria-disabled", "true");
    // A disabled option takes the disabled ink, like a disabled MenuItem.
    await expect(
      getComputedStyle(within(durian).getByText("Durian (sold out)")).color,
    ).not.toBe(
      getComputedStyle(
        within(
          within(listbox).getByRole("option", { name: "Cherry" }),
        ).getByText("Cherry"),
      ).color,
    );
    await expect(listbox.getBoundingClientRect().top).toBeGreaterThan(
      select.getBoundingClientRect().bottom,
    );

    // Picking an option closes the panel and hands the focus back.
    await userEvent.click(
      within(listbox).getByRole("option", { name: "Cherry" }),
    );
    await waitFor(async () => {
      await expect(body.queryByRole("listbox")).toBe(null);
    });
    await expect(select).toHaveTextContent("Cherry");
    await expect(select).toHaveFocus();

    // The keyboard drives it all: Enter opens, End moves to the last enabled
    // option, Enter picks it.
    await userEvent.keyboard("{Enter}");
    await body.findByRole("listbox");
    await userEvent.keyboard("{End}{Enter}");
    await waitFor(async () => {
      await expect(body.queryByRole("listbox")).toBe(null);
    });
    await expect(select).toHaveTextContent("Elderberry");

    // An outlined select is a field: ringed like InputText while focused.
    await expect(getComputedStyle(select).outlineWidth).toBe("1px");
    await expect(select).toHaveAttribute("aria-invalid", "false");

    // An invalid one says so and takes the danger border, like InputText.
    const invalidSelect = canvas.getByRole("combobox", {
      name: "Invalid fruit",
    });
    await expect(invalidSelect).toHaveAttribute("aria-invalid", "true");
    await expect(getComputedStyle(invalidSelect).borderTopColor).not.toBe(
      getComputedStyle(select).borderTopColor,
    );

    // A disabled select is out of the tab order and does not open.
    const disabledSelect = canvas.getByRole("combobox", {
      name: "Disabled fruit",
    });
    await expect(disabledSelect).toHaveAttribute("tabindex", "-1");
    await expect(disabledSelect).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabledSelect, { pointerEventsCheck: 0 });
    await expect(body.queryByRole("listbox")).toBe(null);

    // A tonal one is a pill, ringed on keyboard focus (focus-visible) like a
    // tonal button: inset, inside its raised edge.
    const tonal = canvas.getByRole("combobox", { name: "Tonal fruit" });
    await expect(getComputedStyle(tonal).borderTopWidth).toBe("0px");
    await expect(getComputedStyle(tonal).boxShadow).not.toBe("none");
    await userEvent.tab();
    await expect(tonal).toHaveFocus();
    await expect(getComputedStyle(tonal).outlineWidth).toBe("2px");
    await expect(getComputedStyle(tonal).outlineOffset).toBe("-2px");
  },
};
