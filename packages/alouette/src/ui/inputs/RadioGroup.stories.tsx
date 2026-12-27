import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { Button } from "../actions/Button";
import { Form } from "../forms/Form";
import { FormField } from "../forms/FormField";
import { FormSubmitButton } from "../forms/FormSubmitButton";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { transparentColor } from "../story-components/transparentColor";
import { Radio } from "./Radio";
import { RadioGroup } from "./RadioGroup";

type ThisStory = StoryObj<typeof RadioGroup>;

export default {
  title: "alouette/Inputs/RadioGroup",
  component: RadioGroup,
  parameters: {
    componentSubtitle:
      "Single-choice circle-dot option list. RadioGroup owns the value; Radio children read it via context.",
  },
  argTypes: {
    disabled: { control: "boolean" },
    accent: {
      control: "select",
      options: [undefined, "brand", "danger", "info", "success", "warning"],
    },
  },
} satisfies Meta<typeof RadioGroup>;

export const PreviewRadioGroupStory: ThisStory = {
  name: "RadioGroup Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <RadioGroup defaultValue="week" {...args}>
      <Radio value="day" label="Day" />
      <Radio value="week" label="Week" />
      <Radio value="month" label="Month" />
    </RadioGroup>
  ),
};

function RadioGroupVariant({ accent }: { accent?: Accent }): ReactNode {
  return (
    <Story.SubSection withSurface title={accent ?? "Default"}>
      <RadioGroup accent={accent} defaultValue="week">
        <Radio value="day" label="Selected off / day" />
        <Radio value="week" label="Selected on / week" />
        <Radio disabled value="month" label="Disabled option / month" />
      </RadioGroup>
      <RadioGroup disabled accent={accent} defaultValue="week">
        <Radio value="day" label="Group disabled / day" />
        <Radio value="week" label="Group disabled / week" />
      </RadioGroup>
      <RadioGroup accent={accent}>
        <Radio value="day" label="No selection / day" />
        <Radio value="week" label="No selection / week" />
      </RadioGroup>
    </Story.SubSection>
  );
}

function LongLabelRadioGroup(): ReactNode {
  return (
    <View className="w-[320px]">
      <RadioGroup aria-label="Merge method" defaultValue="squash">
        <Radio
          value="squash"
          label="Squash every commit of the branch into a single one before merging it"
        />
        <Radio value="rebase" label="Rebase and merge" />
      </RadioGroup>
    </View>
  );
}

export const VariantsRadioGroupStory: ThisStory = {
  name: "RadioGroup Variants",
  render: () => (
    <Story>
      <Story.Section title="Variants">
        <RadioGroupVariant />
        <RadioGroupVariant accent="brand" />
        <RadioGroupVariant accent="danger" />
        <RadioGroupVariant accent="success" />
      </Story.Section>
      <Story.Section title="Invalid">
        <Story.SubSection withSurface title="No selection">
          <RadioGroup invalid>
            <Radio value="day" label="Day" />
            <Radio value="week" label="Week" />
          </RadioGroup>
        </Story.SubSection>
        <Story.SubSection withSurface title="Selected, with an accent">
          <RadioGroup invalid accent="brand" defaultValue="week">
            <Radio value="day" label="Day" />
            <Radio value="week" label="Week" />
          </RadioGroup>
        </Story.SubSection>
      </Story.Section>
      <Story.Section title="Long label">
        <Story.SubSection withSurface title="In a 320px frame">
          <LongLabelRadioGroup />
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

export const TestsRadioGroupStory: StoryObj<typeof RadioGroup> = {
  name: "RadioGroup Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <RadioGroup defaultValue="day">
          <Radio value="day" label="Day" />
          <Radio value="week" label="Week" />
          <Radio disabled value="month" label="Month" />
        </RadioGroup>
      </Story.Section>
      <Story.Section title="Stretched">
        <RadioGroup className="self-stretch" defaultValue="comment">
          <Radio value="comment" label="Comment" />
          <Radio value="request-changes" label="Request changes" />
        </RadioGroup>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const day = canvas.getByRole("radio", { name: "Day" });
    const week = canvas.getByRole("radio", { name: "Week" });
    const month = canvas.getByRole("radio", { name: "Month" });

    await expect(day).toHaveAttribute("aria-checked", "true");
    await expect(week).toHaveAttribute("aria-checked", "false");
    await expect(month).toHaveAttribute("aria-disabled", "true");

    // Every row stretches to the group, which shrinks to its widest row: the
    // target does not depend on the label's length, and the hover ground does
    // not span the page.
    const [group, stretchedGroup] = canvas.getAllByRole("radiogroup");
    if (!group || !stretchedGroup) throw new Error("Missing radio groups");
    const groupWidth = group.getBoundingClientRect().width;
    for (const row of [day, week, month]) {
      await expect(row.getBoundingClientRect().width).toBe(groupWidth);
    }
    await expect(groupWidth).toBeLessThan(getContainerWidth(group));

    // `self-stretch` on the group makes it, and every row, fill its container.
    const stretchedWidth = stretchedGroup.getBoundingClientRect().width;
    await expect(stretchedWidth).toBe(getContainerWidth(stretchedGroup));
    for (const row of within(stretchedGroup).getAllByRole("radio")) {
      await expect(row.getBoundingClientRect().width).toBe(stretchedWidth);
    }

    // Keyboard focus (focus-visible) leaves the row's ground alone — a focus
    // ground would stay lit after a mouse click — and moves the ring to the
    // interactive hover foreground. A programmatic focus() counts as keyboard
    // input for `:focus-visible`.
    const dayRing = [...day.querySelectorAll("div")].find(
      (element) => getComputedStyle(element).borderTopWidth === "2px",
    );
    if (!dayRing) throw new Error("No radio ring in the row");
    const restRingColor = getComputedStyle(dayRing).borderTopColor;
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
      expect(getComputedStyle(dayRing).borderTopColor).not.toBe(restRingColor),
    );
    day.blur();

    week.click();

    await waitFor(() => expect(week).toHaveAttribute("aria-checked", "true"));
    await expect(day).toHaveAttribute("aria-checked", "false");

    month.click();
    await expect(month).toHaveAttribute("aria-checked", "false");
    await expect(week).toHaveAttribute("aria-checked", "true");

    // Space selects the focused radio, as Enter does.
    day.focus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(day).toHaveAttribute("aria-checked", "true"));
    await expect(week).toHaveAttribute("aria-checked", "false");
  },
};

export const KeyboardRadioGroupStory: ThisStory = {
  name: "RadioGroup Keyboard Tests",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Selected">
        <View className="items-start gap-xs">
          <Button text="Before" />
          <RadioGroup aria-label="Period" defaultValue="week">
            <Radio value="day" label="Day" />
            <Radio value="week" label="Week" />
            <Radio disabled value="month" label="Month" />
          </RadioGroup>
          <Button text="After" />
        </View>
      </Story.Section>
      <Story.Section title="No selection">
        <RadioGroup aria-label="Size">
          <Radio disabled value="s" label="Small" />
          <Radio value="m" label="Medium" />
          <Radio value="l" label="Large" />
        </RadioGroup>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const period = within(canvas.getByRole("radiogroup", { name: "Period" }));
    const day = period.getByRole("radio", { name: "Day" });
    const week = period.getByRole("radio", { name: "Week" });

    // The group is one Tab stop, on its checked radio.
    canvas.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    await expect(week).toHaveFocus();

    // The arrows move the focus and check what they land on, skipping the
    // disabled radio and wrapping.
    await userEvent.keyboard("{ArrowDown}");
    await expect(day).toHaveFocus();
    await waitFor(() => expect(day).toHaveAttribute("aria-checked", "true"));
    await expect(week).toHaveAttribute("aria-checked", "false");
    await userEvent.keyboard("{ArrowUp}");
    await expect(week).toHaveFocus();
    await waitFor(() => expect(week).toHaveAttribute("aria-checked", "true"));
    await userEvent.keyboard("{ArrowRight}");
    await expect(day).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(week).toHaveFocus();

    // Tab leaves the group, and Shift+Tab comes back to the checked radio.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(week).toHaveFocus();

    // With nothing checked, the stop is the first enabled radio.
    const size = within(canvas.getByRole("radiogroup", { name: "Size" }));
    await expect(size.getByRole("radio", { name: "Small" })).toHaveAttribute(
      "tabindex",
      "-1",
    );
    await expect(size.getByRole("radio", { name: "Medium" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    await expect(size.getByRole("radio", { name: "Large" })).toHaveAttribute(
      "tabindex",
      "-1",
    );
  },
};

export const LongLabelRadioGroupStory: ThisStory = {
  name: "RadioGroup Long Label Tests",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Long label">
        <LongLabelRadioGroup />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup", { name: "Merge method" });
    const long = within(group).getByRole("radio", { name: /^Squash/ });
    const short = within(group).getByRole("radio", {
      name: "Rebase and merge",
    });

    // The label wraps inside the row instead of running past its frame.
    await expect(long.getBoundingClientRect().width).toBeLessThanOrEqual(
      getContainerWidth(group),
    );
    await expect(long.getBoundingClientRect().height).toBeGreaterThan(
      short.getBoundingClientRect().height,
    );
  },
};

interface PlanValues {
  plan: string;
}

function PlanForm(): ReactNode {
  return (
    <Form<PlanValues>
      defaultValues={{ plan: "" }}
      render={({ control, submit, submission }) => (
        <View className="items-start gap-l">
          <FormField
            required="Pick a plan."
            control={control}
            name="plan"
            label="Plan"
            render={({ field, labelId, describedBy, invalid, required }) => (
              <RadioGroup
                value={field.value}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
                onValueChange={field.onChange}
              >
                <Radio value="free" label="Free" />
                <Radio value="pro" label="Pro" />
              </RadioGroup>
            )}
          />
          <FormSubmitButton
            expectedDurationMs={1000}
            label="Subscribe"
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

export const FormRadioGroupStory: ThisStory = {
  name: "RadioGroup Form Tests",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Required">
        <PlanForm />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    const free = within(group).getByRole("radio", { name: "Free" });
    const getRingColor = (): string => {
      const ring = [...free.querySelectorAll("div")].find(
        (element) => getComputedStyle(element).borderTopWidth === "2px",
      );
      if (!ring) throw new Error("No radio ring in the row");
      return getComputedStyle(ring).borderTopColor;
    };
    const restRingColor = getRingColor();

    await expect(group).toHaveAttribute("aria-required", "true");
    await expect(group).toHaveAttribute("aria-invalid", "false");
    await expect(group).not.toHaveAttribute("aria-describedby");

    await userEvent.click(canvas.getByRole("button", { name: "Subscribe" }));

    // The error reaches the group: aria-invalid, the message as its
    // description, and the danger accent on its rings.
    const message = await canvas.findByText("Pick a plan.");
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAttribute("aria-describedby", message.id);
    await waitFor(() => expect(getRingColor()).not.toBe(restRingColor));

    await userEvent.click(free);
    await waitFor(() => expect(group).toHaveAttribute("aria-invalid", "false"));
    await expect(group).not.toHaveAttribute("aria-describedby");
  },
};
