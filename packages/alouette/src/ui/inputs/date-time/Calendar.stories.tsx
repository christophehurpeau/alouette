import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Box } from "../../containers/Box";
import { DensityScope } from "../../containers/DensityScope";
import { Story } from "../../story-components/Story";
import { StoryGrid } from "../../story-components/StoryGrid";
import { finishAnimations } from "../../story-components/finishAnimations";
import { Calendar, type CalendarProps } from "./Calendar";

type ThisStory = StoryObj<typeof Calendar>;

function isWeekend(date: string): boolean {
  return [0, 6].includes(new Date(date).getUTCDay());
}

function DemoCalendar(props: Partial<CalendarProps>): ReactNode {
  return (
    <Box className="surface self-start">
      <Calendar locale="en-GB" today="2026-12-18" {...props} />
    </Box>
  );
}

export default {
  title: "alouette/Inputs/Calendar",
  component: Calendar,
  parameters: {
    componentSubtitle: "A month to pick one day from, always in view.",
  },
  argTypes: {
    locale: { control: "text" },
    min: { control: "text" },
    max: { control: "text" },
    accent: { control: "text" },
  },
} satisfies Meta<typeof Calendar>;

export const CalendarPreviewStory: ThisStory = {
  name: "Calendar Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    locale: "en-GB",
    today: "2026-12-18",
    defaultValue: "2026-12-24",
    "aria-label": "Delivery date",
  },
  render: (args) => <Calendar {...args} />,
};

export const CalendarVariantsStory: ThisStory = {
  name: "Calendar Variants",
  render: () => (
    <Story>
      <Story.Section title="Selection">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="none">
            <DemoCalendar />
          </StoryGrid.Col>
          <StoryGrid.Col title="a day">
            <DemoCalendar defaultValue="2026-12-24" />
          </StoryGrid.Col>
          <StoryGrid.Col title="today">
            <DemoCalendar defaultValue="2026-12-18" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Days that cannot be chosen">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="min and max">
            <DemoCalendar
              min="2026-12-10"
              max="2026-12-28"
              defaultValue="2026-12-24"
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="isDateDisabled">
            <DemoCalendar isDateDisabled={isWeekend} />
          </StoryGrid.Col>
          <StoryGrid.Col title="the selected day">
            <DemoCalendar
              isDateDisabled={isWeekend}
              defaultValue="2026-12-19"
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Locales">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="fr-FR">
            <DemoCalendar locale="fr-FR" defaultValue="2026-12-24" />
          </StoryGrid.Col>
          <StoryGrid.Col title="en-US, from Sunday">
            <DemoCalendar
              locale="en-US"
              weekStartsOn={0}
              defaultValue="2026-12-24"
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="long names (pt-BR, six weeks)">
            <DemoCalendar locale="pt-BR" defaultValue="2026-08-31" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Accents and density">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="success">
            <DemoCalendar accent="success" defaultValue="2026-12-24" />
          </StoryGrid.Col>
          <StoryGrid.Col title="neutral">
            <DemoCalendar accent="neutral" defaultValue="2026-12-24" />
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <DemoCalendar defaultValue="2026-12-24" />
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const CalendarYearsStory: ThisStory = {
  name: "Calendar Years",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Choosing a year">
        <DemoCalendar defaultValue="1987-02-28" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "February 1987, choose a year" }),
    );
    const years = canvas.getByRole("listbox", { name: "choose a year" });
    const selected = within(years).getByRole("option", { name: "1987" });
    await expect(selected).toHaveAttribute("aria-selected", "true");
    await waitFor(async () => {
      await expect(selected).toHaveFocus();
    });
    finishAnimations();
    await expect(selected).toBeVisible();

    await userEvent.keyboard("{ArrowUp}");
    await expect(
      within(years).getByRole("option", { name: "1983" }),
    ).toHaveFocus();
    await userEvent.keyboard(" ");
    await waitFor(async () => {
      await expect(
        canvas.getByRole("button", { name: /28 February 1983/ }),
      ).toHaveFocus();
    });

    await userEvent.click(
      canvas.getByRole("button", { name: "February 1983, choose a year" }),
    );
  },
};

function ControlledCalendar({
  onValueChange,
}: Pick<CalendarProps, "onValueChange">): ReactNode {
  const [value, setValue] = useState<string | null>("2026-12-24");
  return (
    <DemoCalendar
      aria-label="Delivery"
      min="2026-11-20"
      max="2027-01-05"
      isDateDisabled={(date) => date === "2026-12-25"}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
    />
  );
}

export const CalendarTestsStory: ThisStory = {
  name: "Calendar Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn() },
  render: ({ onValueChange }) => (
    <Story noDarkMode>
      <Story.Section title="Controlled">
        <ControlledCalendar onValueChange={onValueChange} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const day = (name: RegExp): HTMLElement =>
      canvas.getByRole("button", { name });

    const grid = canvas.getByRole("grid", { name: "December 2026" });
    await expect(within(grid).getAllByRole("row")).toHaveLength(7);
    await expect(
      within(grid).getAllByRole("columnheader")[0],
    ).toHaveAccessibleName("Monday");
    const monthHeight = grid.getBoundingClientRect().height;

    await expect(day(/18 December/)).toHaveAttribute("aria-current", "date");
    await expect(day(/24 December/).getBoundingClientRect().height).toBe(44);
    await expect(day(/24 December/).getBoundingClientRect().width).toBe(44);
    await expect(
      within(grid).getAllByRole("gridcell", { selected: true }),
    ).toHaveLength(1);

    // One Tab stop, the selected day; the arrows move without selecting.
    await expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    day(/24 December/).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(day(/25 December/)).toHaveFocus();
    await expect(args.onValueChange).not.toHaveBeenCalled();

    // A disabled day is reached, to be read, but not chosen.
    await userEvent.keyboard("{Enter}");
    await userEvent.click(day(/25 December/));
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(
      day(/25 December/).closest('[role="gridcell"]'),
    ).toHaveAttribute("aria-disabled", "true");

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(async () => {
      await expect(day(/ 1 January 2027/)).toHaveFocus();
    });
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2027-01-01");

    // The bounds stop the keyboard and the month buttons.
    await userEvent.keyboard("{PageDown}");
    await waitFor(async () => {
      await expect(day(/ 5 January 2027/)).toHaveFocus();
    });
    await expect(
      canvas.getByRole("button", { name: "Next month" }),
    ).toHaveAttribute("aria-disabled", "true");

    const previous = canvas.getByRole("button", { name: "Previous month" });
    await userEvent.click(previous);
    await userEvent.click(previous);
    const november = canvas.getByRole("grid", { name: "November 2026" });
    await expect(november.getBoundingClientRect().height).toBe(monthHeight);
    await userEvent.click(day(/20 November/));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-11-20");
  },
};

export const CalendarMotionStory: ThisStory = {
  name: "Calendar Motion",
  parameters: { reviewtools: { modes: ["light", "dark"] }, layout: "padded" },
  render: () => <DemoCalendar defaultValue="2026-12-24" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const weeksAnimation = (month: string): string => {
      const weeks = within(canvas.getByRole("grid", { name: month })).getByRole(
        "rowgroup",
      );
      return getComputedStyle(weeks).animationName;
    };

    await expect(weeksAnimation("December 2026")).toBe("none");
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(weeksAnimation("January 2027")).toBe("page-next");

    const previous = canvas.getByRole("button", { name: "Previous month" });
    await userEvent.click(previous);
    await expect(weeksAnimation("December 2026")).toBe("page-previous");

    // A day of the month shown moves nothing.
    const weeks = canvas.getByRole("rowgroup");
    await userEvent.click(canvas.getByRole("button", { name: /10 December/ }));
    await expect(canvas.getByRole("rowgroup")).toBe(weeks);
  },
};
