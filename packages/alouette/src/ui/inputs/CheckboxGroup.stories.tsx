import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { ExternalLinkText } from "../actions/ExternalLinkText";
import { InteractiveBox } from "../containers/Box";
import { Form } from "../forms/Form";
import { FormField } from "../forms/FormField";
import { FormSubmitButton } from "../forms/FormSubmitButton";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { CheckboxIndicator } from "../selection/CheckboxIndicator";
import { Story } from "../story-components/Story";
import { transparentColor } from "../story-components/transparentColor";
import { Checkbox } from "./Checkbox";
import { CheckboxGroup } from "./CheckboxGroup";

type ThisStory = StoryObj<typeof CheckboxGroup>;

export default {
  title: "alouette/Inputs/CheckboxGroup",
  component: CheckboxGroup,
  parameters: {
    componentSubtitle:
      "Multi-choice checkbox list. CheckboxGroup owns the checked values; Checkbox children read them via context. A Checkbox outside any group is a standalone boolean.",
  },
  argTypes: {
    disabled: { control: "boolean" },
    accent: {
      control: "select",
      options: [undefined, "brand", "danger", "info", "success", "warning"],
    },
  },
} satisfies Meta<typeof CheckboxGroup>;

export const PreviewCheckboxGroupStory: ThisStory = {
  name: "CheckboxGroup Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <CheckboxGroup defaultValues={["week"]} {...args}>
      <Checkbox value="day" label="Day" />
      <Checkbox value="week" label="Week" />
      <Checkbox value="month" label="Month" />
    </CheckboxGroup>
  ),
};

function CheckboxGroupVariant({ accent }: { accent?: Accent }): ReactNode {
  return (
    <Story.SubSection withSurface title={accent ?? "Default"}>
      <CheckboxGroup accent={accent} defaultValues={["week", "month"]}>
        <Checkbox value="day" label="Unchecked / day" />
        <Checkbox value="week" label="Checked / week" />
        <Checkbox disabled value="month" label="Disabled checked / month" />
        <Checkbox disabled value="year" label="Disabled unchecked / year" />
      </CheckboxGroup>
      <CheckboxGroup disabled accent={accent} defaultValues={["week"]}>
        <Checkbox value="day" label="Group disabled / day" />
        <Checkbox value="week" label="Group disabled / week" />
      </CheckboxGroup>
      <CheckboxGroup accent={accent}>
        <Checkbox value="day" label="No selection / day" />
        <Checkbox value="week" label="No selection / week" />
      </CheckboxGroup>
    </Story.SubSection>
  );
}

function StandaloneCheckboxVariant({ accent }: { accent?: Accent }): ReactNode {
  return (
    <Story.SubSection withSurface title={accent ?? "Default"}>
      <Checkbox accent={accent} label="Unchecked" />
      <Checkbox defaultChecked accent={accent} label="Checked" />
      <Checkbox disabled accent={accent} label="Disabled unchecked" />
      <Checkbox
        defaultChecked
        disabled
        accent={accent}
        label="Disabled checked"
      />
    </Story.SubSection>
  );
}

function LongLabelCheckboxes(): ReactNode {
  return (
    <View className="w-[320px] gap-xs">
      <CheckboxGroup aria-label="Notify me" defaultValues={["reviews"]}>
        <Checkbox
          value="reviews"
          label="When someone requests my review on a pull request of a repository I watch"
        />
        <Checkbox value="mentions" label="Mentions" />
      </CheckboxGroup>
      <Checkbox label="I have read and accept the terms of service and the privacy policy" />
    </View>
  );
}

export const VariantsCheckboxGroupStory: ThisStory = {
  name: "CheckboxGroup Variants",
  render: () => (
    <Story>
      <Story.Section title="Group">
        <CheckboxGroupVariant />
        <CheckboxGroupVariant accent="brand" />
        <CheckboxGroupVariant accent="danger" />
        <CheckboxGroupVariant accent="success" />
      </Story.Section>
      <Story.Section title="Standalone">
        <StandaloneCheckboxVariant />
        <StandaloneCheckboxVariant accent="brand" />
        <StandaloneCheckboxVariant accent="danger" />
      </Story.Section>
      <Story.Section title="Invalid">
        <Story.SubSection withSurface title="Standalone">
          <Checkbox invalid label="Unchecked" />
          <Checkbox invalid defaultChecked accent="brand" label="Checked" />
        </Story.SubSection>
        <Story.SubSection withSurface title="Group">
          <CheckboxGroup invalid defaultValues={["week"]}>
            <Checkbox value="day" label="Day" />
            <Checkbox value="week" label="Week" />
          </CheckboxGroup>
        </Story.SubSection>
      </Story.Section>
      <Story.Section title="Long label">
        <Story.SubSection withSurface title="In a 320px frame">
          <LongLabelCheckboxes />
        </Story.SubSection>
      </Story.Section>
    </Story>
  ),
};

/** The content-box width of the first ancestor that lays `element` out. */
function getContainerWidth(element: HTMLElement): number {
  let container = element.parentElement;
  while (container && getComputedStyle(container).display === "contents") {
    container = container.parentElement;
  }
  if (!container) throw new Error("No laid-out container");
  const style = getComputedStyle(container);
  return (
    container.getBoundingClientRect().width -
    Number.parseFloat(style.borderLeftWidth) -
    Number.parseFloat(style.paddingLeft) -
    Number.parseFloat(style.paddingRight) -
    Number.parseFloat(style.borderRightWidth)
  );
}

export const TestsCheckboxGroupStory: ThisStory = {
  name: "CheckboxGroup Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValuesChange: fn() },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <CheckboxGroup
          aria-label="Periods"
          defaultValues={["day"]}
          onValuesChange={args.onValuesChange}
        >
          <Checkbox value="day" label="Day" />
          <Checkbox value="week" label="Week" />
          <Checkbox disabled value="month" label="Month" />
        </CheckboxGroup>
      </Story.Section>
      <Story.Section title="Stretched">
        <CheckboxGroup aria-label="Notifications" className="self-stretch">
          <Checkbox value="email" label="Email" />
          <Checkbox value="push" label="Push notifications" />
        </CheckboxGroup>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    const group = canvas.getByRole("group", { name: "Periods" });
    const day = within(group).getByRole("checkbox", { name: "Day" });
    const week = within(group).getByRole("checkbox", { name: "Week" });
    const month = within(group).getByRole("checkbox", { name: "Month" });

    await expect(day).toHaveAttribute("aria-checked", "true");
    await expect(week).toHaveAttribute("aria-checked", "false");
    await expect(month).toHaveAttribute("aria-disabled", "true");
    await expect(day.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);

    // Every row stretches to the group, which shrinks to its widest row.
    const groupWidth = group.getBoundingClientRect().width;
    for (const row of [day, week, month]) {
      await expect(row.getBoundingClientRect().width).toBe(groupWidth);
    }
    await expect(groupWidth).toBeLessThan(getContainerWidth(group));

    // `self-stretch` on the group makes it, and every row, fill its container.
    const stretchedGroup = canvas.getByRole("group", { name: "Notifications" });
    const stretchedWidth = stretchedGroup.getBoundingClientRect().width;
    await expect(stretchedWidth).toBe(getContainerWidth(stretchedGroup));
    for (const row of within(stretchedGroup).getAllByRole("checkbox")) {
      await expect(row.getBoundingClientRect().width).toBe(stretchedWidth);
    }

    // Keyboard focus (focus-visible) leaves the row's ground alone — a focus
    // ground would stay lit after a mouse click — and moves the box to the
    // interactive hover foreground. A programmatic focus() counts as keyboard
    // input for `:focus-visible`.
    const dayBox = [...day.querySelectorAll("div")].find(
      (element) => getComputedStyle(element).borderTopWidth === "2px",
    );
    if (!dayBox) throw new Error("No checkbox box in the row");
    const restBoxColor = getComputedStyle(dayBox).backgroundColor;
    await expect(getComputedStyle(day).backgroundColor).toMatch(
      transparentColor,
    );
    day.focus();
    await expect(getComputedStyle(day).backgroundColor).toMatch(
      transparentColor,
    );
    // The row wears the `soft` material, so it is ringed inside its edge.
    await expect(getComputedStyle(day).outlineWidth).toBe("2px");
    await expect(getComputedStyle(day).outlineOffset).toBe("-2px");
    await waitFor(() =>
      expect(getComputedStyle(dayBox).backgroundColor).not.toBe(restBoxColor),
    );
    day.blur();

    week.click();

    await waitFor(() => expect(week).toHaveAttribute("aria-checked", "true"));
    await expect(day).toHaveAttribute("aria-checked", "true");
    await expect(args.onValuesChange).toHaveBeenLastCalledWith(["day", "week"]);

    day.click();

    await waitFor(() => expect(day).toHaveAttribute("aria-checked", "false"));
    await expect(args.onValuesChange).toHaveBeenLastCalledWith(["week"]);

    month.click();
    await expect(month).toHaveAttribute("aria-checked", "false");

    // Space toggles the focused checkbox, as Enter does.
    day.focus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(day).toHaveAttribute("aria-checked", "true"));
    await expect(args.onValuesChange).toHaveBeenLastCalledWith(["week", "day"]);
    await userEvent.keyboard(" ");
    await waitFor(() => expect(day).toHaveAttribute("aria-checked", "false"));

    month.focus();
    await userEvent.keyboard(" ");
    await expect(month).toHaveAttribute("aria-checked", "false");
  },
};

export const TestsStandaloneCheckboxStory: ThisStory = {
  name: "Checkbox Standalone Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Standalone">
        <Checkbox label="Accept terms" />
        <Checkbox defaultChecked disabled label="Locked" />
        <Checkbox accent="danger" label="Delete my data" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const terms = canvas.getByRole("checkbox", { name: "Accept terms" });
    const locked = canvas.getByRole("checkbox", { name: "Locked" });
    const danger = canvas.getByRole("checkbox", { name: "Delete my data" });

    await expect(terms).toHaveAttribute("aria-checked", "false");

    // A standalone row keeps its own width.
    await expect(terms.getBoundingClientRect().width).toBeLessThan(
      getContainerWidth(terms),
    );

    // An unchecked box already carries its accent.
    const getBoxBorderColor = (row: HTMLElement): string | undefined => {
      const box = [...row.querySelectorAll("div")].find(
        (element) => getComputedStyle(element).borderTopWidth === "2px",
      );
      return box && getComputedStyle(box).borderTopColor;
    };
    await expect(getBoxBorderColor(danger)).not.toBe(getBoxBorderColor(terms));

    terms.click();
    await waitFor(() => expect(terms).toHaveAttribute("aria-checked", "true"));

    terms.click();
    await waitFor(() => expect(terms).toHaveAttribute("aria-checked", "false"));

    await expect(locked).toHaveAttribute("aria-checked", "true");
    locked.click();
    await expect(locked).toHaveAttribute("aria-checked", "true");
  },
};

/** The box of `element`, or of the first descendant laid out under a `display: contents` scope. */
function laidOutBox(element: Element | null): DOMRect {
  let box = element;
  while (box && getComputedStyle(box).display === "contents") {
    box = box.firstElementChild;
  }
  if (!box) throw new Error("No laid-out box");
  return box.getBoundingClientRect();
}

export const LongLabelCheckboxGroupStory: ThisStory = {
  name: "Checkbox Long Label Tests",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Long label">
        <LongLabelCheckboxes />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const reviews = canvas.getByRole("checkbox", { name: /^When someone/ });
    const mentions = canvas.getByRole("checkbox", { name: "Mentions" });
    const terms = canvas.getByRole("checkbox", { name: /^I have read/ });

    // The labels wrap inside their rows instead of running past the frame,
    // the box level with their first line.
    for (const row of [reviews, terms]) {
      await expect(row.getBoundingClientRect().width).toBeLessThanOrEqual(320);
      await expect(row.getBoundingClientRect().height).toBeGreaterThan(
        mentions.getBoundingClientRect().height,
      );
      const label = within(row).getByText(row.getAttribute("aria-label")!);
      const box = laidOutBox(label.previousElementSibling);
      await expect(
        Math.abs(box.top - label.getBoundingClientRect().top),
      ).toBeLessThan(1);
    }

    // A single line stays centered in the control height.
    const mentionsRow = mentions.getBoundingClientRect();
    const mentionsBox = laidOutBox(
      within(mentions).getByText("Mentions").previousElementSibling,
    );
    await expect(
      Math.abs(
        mentionsBox.top +
          mentionsBox.height / 2 -
          (mentionsRow.top + mentionsRow.height / 2),
      ),
    ).toBeLessThan(1);
  },
};

interface TermsValues {
  channels: string[];
  terms: boolean;
}

function TermsForm(): ReactNode {
  return (
    <Form<TermsValues>
      defaultValues={{ channels: [], terms: false }}
      render={({ control, submit, submission }) => (
        <View className="items-start gap-l">
          <FormField
            required="Pick at least one channel."
            control={control}
            name="channels"
            label="Channels"
            render={({ field, labelId, describedBy, invalid }) => (
              <CheckboxGroup
                values={field.value}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                invalid={invalid}
                onValuesChange={field.onChange}
              >
                <Checkbox value="email" label="Email" />
                <Checkbox value="sms" label="SMS" />
              </CheckboxGroup>
            )}
          />
          <FormField
            required="Accept the terms to continue."
            control={control}
            name="terms"
            label="Terms"
            render={({ field, describedBy, invalid, required }) => (
              <Checkbox
                label="I accept the terms"
                checked={field.value}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
                onValueChange={field.onChange}
              />
            )}
          />
          <FormSubmitButton
            expectedDurationMs={1000}
            label="Sign up"
            errorToMessage={() => "Please fix the errors above."}
            submission={submission}
            onPress={submit}
          />
        </View>
      )}
      onSubmit={() => {}}
    />
  );
}

export const FormCheckboxStory: ThisStory = {
  name: "Checkbox Form Tests",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Required">
        <TermsForm />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const channels = canvas.getByRole("group", { name: "Channels" });
    const terms = canvas.getByRole("checkbox", { name: "I accept the terms" });
    const getBoxBorderColor = (): string => {
      const box = [...terms.querySelectorAll("div")].find(
        (element) => getComputedStyle(element).borderTopWidth === "2px",
      );
      if (!box) throw new Error("No checkbox box in the row");
      return getComputedStyle(box).borderTopColor;
    };
    const restBoxColor = getBoxBorderColor();

    await expect(terms).toHaveAttribute("aria-required", "true");
    await expect(terms).toHaveAttribute("aria-invalid", "false");
    await expect(terms).not.toHaveAttribute("aria-describedby");

    await userEvent.click(canvas.getByRole("button", { name: "Sign up" }));

    // The error reaches the checkbox: aria-invalid, the message as its
    // description, and the danger accent on its box.
    const message = await canvas.findByText("Accept the terms to continue.");
    await expect(terms).toHaveAttribute("aria-invalid", "true");
    await expect(terms).toHaveAccessibleDescription(
      "Accept the terms to continue.",
    );
    await expect(terms).toHaveAttribute("aria-describedby", message.id);
    await waitFor(() => expect(getBoxBorderColor()).not.toBe(restBoxColor));
    await expect(channels).toHaveAttribute("aria-invalid", "true");
    await expect(channels).toHaveAttribute(
      "aria-describedby",
      canvas.getByText("Pick at least one channel.").id,
    );

    await userEvent.click(terms);
    await waitFor(() => expect(terms).toHaveAttribute("aria-invalid", "false"));
    await expect(terms).not.toHaveAttribute("aria-describedby");
  },
};

interface TaskListItemProps {
  label: string;
  defaultChecked?: boolean;
  children: ReactNode;
}

function TaskListItem({
  label,
  defaultChecked = false,
  children,
}: TaskListItemProps): ReactNode {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <View className="flex-row items-center gap-xs">
      <InteractiveBox
        withFocusVisibleOutline
        withPressEffect={false}
        role="checkbox"
        aria-checked={checked}
        aria-label={label}
        className="group min-h-control-md min-w-control-md items-center justify-center rounded-xs hover:bg-interactive-soft-hover active:bg-interactive-soft-active"
        onPress={() => {
          setChecked(!checked);
        }}
      >
        <CheckboxIndicator withPressEffect selected={checked} />
      </InteractiveBox>
      <Text className="shrink text-base">{children}</Text>
    </View>
  );
}

export const ComposedCheckboxIndicatorStory: ThisStory = {
  name: "CheckboxIndicator Composed",
  parameters: {
    docs: {
      description: {
        story:
          "A task list: the box alone is the pressable, beside formatted content that may hold a link. The pressable carries `group`, the role, the checked state and the accessible name; `CheckboxIndicator` only draws.",
      },
    },
  },
  render: () => (
    <Story>
      <Story.Section title="Task list">
        <TaskListItem defaultChecked label="Write the release notes">
          Write the <Text className="font-body-bold">release notes</Text>
        </TaskListItem>
        <TaskListItem label="Read the migration guide">
          Read the{" "}
          <ExternalLinkText
            href="https://github.com/christophehurpeau/alouette"
            text="migration guide"
          />
        </TaskListItem>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const notes = canvas.getAllByRole("checkbox", {
      name: "Write the release notes",
    })[0];
    const guide = canvas.getAllByRole("checkbox", {
      name: "Read the migration guide",
    })[0];
    if (!notes || !guide) throw new Error("Missing task checkbox");

    await expect(notes).toHaveAttribute("aria-checked", "true");
    await expect(guide).toHaveAttribute("aria-checked", "false");
    await expect(guide.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44,
    );
    await expect(guide.getBoundingClientRect().width).toBeGreaterThanOrEqual(
      44,
    );

    // The link sits outside the pressable: it does not toggle the box.
    const link = canvas.getAllByRole("link", { name: /migration guide/ })[0];
    if (!link) throw new Error("Missing link");
    await expect(guide.contains(link)).toBe(false);

    guide.click();
    await waitFor(() => expect(guide).toHaveAttribute("aria-checked", "true"));
  },
};
