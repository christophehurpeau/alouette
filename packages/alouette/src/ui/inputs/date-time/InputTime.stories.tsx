import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { DensityScope } from "../../containers/DensityScope";
import { View } from "../../primitives/View";
import { Story } from "../../story-components/Story";
import { StoryGrid } from "../../story-components/StoryGrid";
import { InputTime } from "./InputTime";
import type { InputTimeProps } from "./InputTime.shared";

type ThisStory = StoryObj<typeof InputTime>;

function DemoInputTime(props: Partial<InputTimeProps>): ReactNode {
  return (
    <InputTime
      locale="en-GB"
      minuteStep={5}
      aria-label="Start time"
      {...props}
    />
  );
}

export default {
  title: "alouette/Inputs/InputTime",
  component: InputTime,
  parameters: {
    componentSubtitle: "A time of day, picked in columns or typed.",
  },
  argTypes: {
    locale: { control: "text" },
    hourCycle: { control: "inline-radio", options: [undefined, "h12", "h23"] },
    minuteStep: { control: "number" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    clearable: { control: "boolean" },
  },
} satisfies Meta<typeof InputTime>;

export const InputTimePreviewStory: ThisStory = {
  name: "InputTime Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { locale: "en-GB", minuteStep: 5, "aria-label": "Start time" },
  render: (args) => <InputTime {...args} />,
};

export const InputTimeVariantsStory: ThisStory = {
  name: "InputTime Variants",
  render: () => (
    <Story>
      <Story.Section title="States">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="empty">
            <DemoInputTime />
          </StoryGrid.Col>
          <StoryGrid.Col title="a time">
            <DemoInputTime defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled">
            <DemoInputTime disabled defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="invalid">
            <DemoInputTime invalid defaultValue="14:30" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Hour cycle">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="en-US">
            <DemoInputTime locale="en-US" defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="en-US, empty">
            <DemoInputTime locale="en-US" />
          </StoryGrid.Col>
          <StoryGrid.Col title="ko-KR">
            <DemoInputTime locale="ko-KR" defaultValue="14:30" />
          </StoryGrid.Col>
          <StoryGrid.Col title="en-US, forced to h23">
            <DemoInputTime
              locale="en-US"
              hourCycle="h23"
              defaultValue="14:30"
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Widths and density">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="narrow">
            <View className="w-[140px]">
              <DemoInputTime locale="en-US" defaultValue="14:30" />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <DemoInputTime defaultValue="14:30" />
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const InputTimeOpenStory: ThisStory = {
  name: "InputTime Open",
  args: { onValueChange: fn(), onTextErrorChange: fn() },
  render: ({ onValueChange, onTextErrorChange }) => (
    <Story noDarkMode>
      <Story.Section title="Open">
        <View className="w-[320px] min-h-[400px]">
          <DemoInputTime
            clearable
            locale="en-US"
            max="20:00"
            onValueChange={onValueChange}
            onTextErrorChange={onTextErrorChange}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole("textbox", { name: "Start time" });
    const opener = canvas.getByRole("button", { name: "Choose a time" });

    // The value stays over 24 hours, whatever the locale writes.
    await userEvent.type(input, "1437");
    await userEvent.tab();
    await expect(input).toHaveValue("2:37 PM");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("14:37");

    await userEvent.clear(input);
    await userEvent.type(input, "9 pm");
    await userEvent.tab();
    await expect(args.onTextErrorChange).toHaveBeenLastCalledWith(
      "unavailable",
    );
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await userEvent.clear(input);
    await userEvent.type(input, "2:30 pm");
    await userEvent.tab();
    await expect(args.onTextErrorChange).toHaveBeenLastCalledWith(null);

    // The panel stays open while the time is picked.
    await userEvent.click(opener);
    const dialog = within(
      await body.findByRole("dialog", { name: "Start time" }),
    );
    const hours = within(dialog.getByRole("listbox", { name: "Hours" }));
    await waitFor(async () => {
      await expect(hours.getByRole("option", { name: "2" })).toHaveFocus();
    });
    await userEvent.click(hours.getByRole("option", { name: "4" }));
    await expect(input).toHaveValue("4:30 PM");
    await userEvent.click(
      within(dialog.getByRole("listbox", { name: "Minutes" })).getByRole(
        "option",
        { name: "45" },
      ),
    );
    await expect(args.onValueChange).toHaveBeenLastCalledWith("16:45");
    await userEvent.click(dialog.getByRole("button", { name: "Done" }));
    await waitFor(async () => {
      await expect(opener).toHaveFocus();
    });
    await expect(body.queryByRole("dialog")).toBe(null);

    await userEvent.click(opener);
    await body.findByRole("dialog", { name: "Start time" });
  },
};

export const InputTimeOpen24HoursStory: ThisStory = {
  name: "InputTime Open 24 Hours",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Open, over 24 hours">
        <View className="w-[320px] min-h-[400px]">
          <DemoInputTime clearable locale="fr-FR" defaultValue="14:30" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      canvas.getByRole("textbox", { name: "Start time" }),
    ).toHaveValue("14:30");

    await userEvent.click(
      canvas.getByRole("button", { name: "Choose a time" }),
    );
    const dialog = within(
      await body.findByRole("dialog", { name: "Start time" }),
    );
    await expect(dialog.getAllByRole("listbox")).toHaveLength(2);
    const hours = within(dialog.getByRole("listbox", { name: "Hours" }));
    await expect(hours.getAllByRole("option")).toHaveLength(24);
    await waitFor(async () => {
      await expect(hours.getByRole("option", { name: "14" })).toHaveFocus();
    });
  },
};
