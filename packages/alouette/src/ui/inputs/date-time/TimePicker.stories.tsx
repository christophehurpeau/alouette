import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Box } from "../../containers/Box";
import { DensityScope } from "../../containers/DensityScope";
import { Story } from "../../story-components/Story";
import { StoryGrid } from "../../story-components/StoryGrid";
import { TimePicker, type TimePickerProps } from "./TimePicker";

type ThisStory = StoryObj<typeof TimePicker>;

function DemoTimePicker(props: Partial<TimePickerProps>): ReactNode {
  return (
    <Box className="surface self-start">
      <TimePicker locale="en-GB" minuteStep={5} {...props} />
    </Box>
  );
}

export default {
  title: "alouette/Inputs/TimePicker",
  component: TimePicker,
  parameters: {
    componentSubtitle: "Columns of hours and minutes to pick a time from.",
  },
  argTypes: {
    locale: { control: "text" },
    hourCycle: { control: "inline-radio", options: [undefined, "h12", "h23"] },
    minuteStep: { control: "number" },
    min: { control: "text" },
    max: { control: "text" },
  },
} satisfies Meta<typeof TimePicker>;

export const TimePickerPreviewStory: ThisStory = {
  name: "TimePicker Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    locale: "en-GB",
    minuteStep: 5,
    defaultValue: "14:30",
    "aria-label": "Start time",
  },
  render: (args) => <TimePicker {...args} />,
};

export const TimePickerVariantsStory: ThisStory = {
  name: "TimePicker Variants",
  render: () => (
    <Story>
      <Story.Section title="Selection">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="none">
            <DemoTimePicker />
          </StoryGrid.Col>
          <StoryGrid.Col title="a time">
            <DemoTimePicker defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="the last one">
            <DemoTimePicker defaultValue="23:55" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Hour cycle">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="en-US">
            <DemoTimePicker locale="en-US" defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="ko-KR">
            <DemoTimePicker locale="ko-KR" defaultValue="09:15" />
          </StoryGrid.Col>
          <StoryGrid.Col title="en-US, forced to h23">
            <DemoTimePicker
              locale="en-US"
              hourCycle="h23"
              defaultValue="14:30"
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Minutes and bounds">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="every 15 minutes">
            <DemoTimePicker minuteStep={15} defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="a value off the step">
            <DemoTimePicker minuteStep={15} defaultValue="14:37" />
          </StoryGrid.Col>
          <StoryGrid.Col title="09:30 to 18:00">
            <DemoTimePicker min="09:30" max="18:00" defaultValue="09:45" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Accents and density">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="success">
            <DemoTimePicker accent="success" defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="neutral">
            <DemoTimePicker accent="neutral" defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <DemoTimePicker defaultValue="14:30" />
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const TimePickerTestsStory: ThisStory = {
  name: "TimePicker Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn() },
  render: ({ onValueChange }) => (
    <Story noDarkMode>
      <Story.Section title="Twelve hours, from 09:30">
        <DemoTimePicker
          locale="en-US"
          min="09:30"
          minuteStep={15}
          onValueChange={onValueChange}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const hours = within(canvas.getByRole("listbox", { name: "Hours" }));
    const minutes = within(canvas.getByRole("listbox", { name: "Minutes" }));
    const periods = within(canvas.getByRole("listbox", { name: "AM or PM" }));

    await expect(hours.getAllByRole("option")).toHaveLength(12);
    await expect(hours.getByRole("option", { name: "8" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    // An hour picked first is on the hour, or on the first minute it has.
    await userEvent.click(hours.getByRole("option", { name: "9" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("09:30");
    await expect(minutes.getByRole("option", { name: "15" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    await userEvent.click(periods.getByRole("option", { name: "PM" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("21:30");
    await expect(hours.getByRole("option", { name: "9" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    // Each column is one Tab stop, moved by the arrows without selecting.
    hours.getByRole("option", { name: "9" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(hours.getByRole("option", { name: "10" })).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("21:30");
    await userEvent.keyboard(" ");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("22:30");
    await userEvent.tab();
    await waitFor(async () => {
      await expect(minutes.getByRole("option", { name: "30" })).toHaveFocus();
    });
    await userEvent.keyboard("{End}{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("22:45");
  },
};
