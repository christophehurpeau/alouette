import { expect, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Box } from "../../containers/Box";
import { DensityScope } from "../../containers/DensityScope";
import { Story } from "../../story-components/Story";
import { StoryGrid } from "../../story-components/StoryGrid";
import { RangeCalendar, type RangeCalendarProps } from "./RangeCalendar";

type ThisStory = StoryObj<typeof RangeCalendar>;

function DemoRangeCalendar(props: Partial<RangeCalendarProps>): ReactNode {
  return (
    <Box className="surface self-start">
      <RangeCalendar locale="en-GB" today="2026-12-18" {...props} />
    </Box>
  );
}

export default {
  title: "alouette/Inputs/RangeCalendar",
  component: RangeCalendar,
  parameters: {
    componentSubtitle: "A month to pick a first and a last day from.",
  },
  argTypes: {
    locale: { control: "text" },
    min: { control: "text" },
    max: { control: "text" },
    accent: { control: "text" },
  },
} satisfies Meta<typeof RangeCalendar>;

export const RangeCalendarPreviewStory: ThisStory = {
  name: "RangeCalendar Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    locale: "en-GB",
    today: "2026-12-18",
    defaultValue: { start: "2026-12-10", end: "2026-12-22" },
    "aria-label": "Stay",
  },
  render: (args) => <RangeCalendar {...args} />,
};

export const RangeCalendarVariantsStory: ThisStory = {
  name: "RangeCalendar Variants",
  render: () => (
    <Story>
      <Story.Section title="Ranges">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="none">
            <DemoRangeCalendar />
          </StoryGrid.Col>
          <StoryGrid.Col title="over several weeks">
            <DemoRangeCalendar
              defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="one day">
            <DemoRangeCalendar
              defaultValue={{ start: "2026-12-10", end: "2026-12-10" }}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="past the month">
            <DemoRangeCalendar
              defaultValue={{ start: "2026-12-24", end: "2027-01-03" }}
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Days that cannot be chosen">
        <DemoRangeCalendar
          min="2026-12-07"
          isDateDisabled={(date) => date === "2026-12-15"}
          defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
        />
      </Story.Section>
      <Story.Section title="Accents and density">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="success">
            <DemoRangeCalendar
              accent="success"
              defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="neutral">
            <DemoRangeCalendar
              accent="neutral"
              defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <DemoRangeCalendar
                defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
              />
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const RangeCalendarTestsStory: ThisStory = {
  name: "RangeCalendar Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn() },
  render: ({ onValueChange }) => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <DemoRangeCalendar
          defaultValue={{ start: "2026-12-01", end: "2026-12-03" }}
          onValueChange={onValueChange}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const day = (name: RegExp): HTMLElement =>
      canvas.getByRole("button", { name });
    const selectedDays = (): number =>
      canvas.queryAllByRole("gridcell", { selected: true }).length;
    await expect(selectedDays()).toBe(3);
    await expect(canvas.getByRole("grid")).toHaveAttribute(
      "aria-multiselectable",
      "true",
    );

    // The first day replaces the range on screen, not the value.
    await userEvent.click(day(/ 16 December/));
    await expect(selectedDays()).toBe(1);
    await expect(args.onValueChange).not.toHaveBeenCalled();

    await userEvent.hover(day(/ 20 December/));
    await expect(selectedDays()).toBe(5);

    // The last day may come before the first.
    await userEvent.click(day(/ 14 December/));
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      start: "2026-12-14",
      end: "2026-12-16",
    });
    await expect(selectedDays()).toBe(3);

    // With the keyboard, over the end of the month.
    day(/ 14 December/).focus();
    await userEvent.keyboard("{End}{ArrowDown}{Enter}");
    await userEvent.keyboard("{PageDown}");
    await expect(canvas.getByRole("grid")).toHaveAccessibleName("January 2027");
    await expect(selectedDays()).toBe(27);
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      start: "2026-12-27",
      end: "2027-01-27",
    });
    await expect(canvas.getByRole("grid")).toHaveAccessibleName("January 2027");
  },
};
