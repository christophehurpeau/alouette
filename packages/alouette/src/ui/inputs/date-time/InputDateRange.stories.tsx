import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { DensityScope } from "../../containers/DensityScope";
import { View } from "../../primitives/View";
import { Story } from "../../story-components/Story";
import { StoryGrid } from "../../story-components/StoryGrid";
import { InputDateRange, type InputDateRangeProps } from "./InputDateRange";

type ThisStory = StoryObj<typeof InputDateRange>;

function DemoInputDateRange(props: Partial<InputDateRangeProps>): ReactNode {
  return (
    <InputDateRange
      locale="en-GB"
      today="2026-12-18"
      aria-label="Stay"
      {...props}
    />
  );
}

export default {
  title: "alouette/Inputs/InputDateRange",
  component: InputDateRange,
  parameters: {
    componentSubtitle: "A first and a last day, picked in one calendar.",
  },
  argTypes: {
    locale: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    clearable: { control: "boolean" },
  },
} satisfies Meta<typeof InputDateRange>;

export const InputDateRangePreviewStory: ThisStory = {
  name: "InputDateRange Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { locale: "en-GB", today: "2026-12-18", "aria-label": "Stay" },
  render: (args) => <InputDateRange {...args} />,
};

export const InputDateRangeVariantsStory: ThisStory = {
  name: "InputDateRange Variants",
  render: () => (
    <Story>
      <Story.Section title="States">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="empty">
            <DemoInputDateRange />
          </StoryGrid.Col>
          <StoryGrid.Col title="a range">
            <DemoInputDateRange
              defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled">
            <DemoInputDateRange
              disabled
              defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="invalid">
            <DemoInputDateRange invalid />
          </StoryGrid.Col>
          <StoryGrid.Col title="own placeholder">
            <DemoInputDateRange placeholder="Any dates" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Widths and density">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="narrow">
            <View className="w-[200px]">
              <DemoInputDateRange
                defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <DemoInputDateRange
                defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
              />
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const InputDateRangeOpenStory: ThisStory = {
  name: "InputDateRange Open",
  args: { onValueChange: fn() },
  render: ({ onValueChange }) => (
    <Story noDarkMode>
      <Story.Section title="Open">
        <View className="w-[320px] min-h-[480px]">
          <DemoInputDateRange
            clearable
            defaultValue={{ start: "2026-12-10", end: "2026-12-22" }}
            onValueChange={onValueChange}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = within(canvasElement).getByRole("combobox", {
      name: "Stay",
    });
    await expect(trigger).toHaveTextContent("10/12/2026 – 22/12/2026");
    const pressDay = async (name: RegExp): Promise<void> => {
      await userEvent.click(await body.findByRole("button", { name }));
    };

    // Closed on half a range, the field keeps the one it had.
    await userEvent.click(trigger);
    await pressDay(/ 14 December/);
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(trigger).toHaveTextContent("10/12/2026 – 22/12/2026");

    await userEvent.keyboard("{ArrowDown}");
    await pressDay(/ 14 December/);
    await pressDay(/ 20 December/);
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      start: "2026-12-14",
      end: "2026-12-20",
    });
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    await expect(trigger).toHaveTextContent("14/12/2026 – 20/12/2026");

    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole("button", { name: "Clear" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
    await expect(trigger).toHaveTextContent("DD/MM/YYYY – DD/MM/YYYY");

    await userEvent.click(trigger);
    await pressDay(/ 9 December/);
    await userEvent.hover(
      await body.findByRole("button", { name: / 23 December/ }),
    );
  },
};
