import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useRef } from "react";
import { DensityScope } from "../../containers/DensityScope";
import { Form } from "../../forms/Form";
import { FormField } from "../../forms/FormField";
import { FormSubmitButton } from "../../forms/FormSubmitButton";
import { View } from "../../primitives/View";
import { Story } from "../../story-components/Story";
import { StoryGrid } from "../../story-components/StoryGrid";
import { InputDate } from "./InputDate";
import type { InputDateProps } from "./InputDate.shared";
import type { PickerTextError } from "./pickerField.shared";

type ThisStory = StoryObj<typeof InputDate>;

function DemoInputDate(props: Partial<InputDateProps>): ReactNode {
  return (
    <InputDate
      locale="en-GB"
      today="2026-12-18"
      aria-label="Due date"
      {...props}
    />
  );
}

export default {
  title: "alouette/Inputs/InputDate",
  component: InputDate,
  parameters: {
    componentSubtitle:
      "One date, picked in a calendar or typed in the order of the locale.",
  },
  argTypes: {
    locale: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    clearable: { control: "boolean" },
    min: { control: "text" },
    max: { control: "text" },
  },
} satisfies Meta<typeof InputDate>;

export const InputDatePreviewStory: ThisStory = {
  name: "InputDate Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { locale: "en-GB", today: "2026-12-18", "aria-label": "Due date" },
  render: (args) => <InputDate {...args} />,
};

export const InputDateVariantsStory: ThisStory = {
  name: "InputDate Variants",
  render: () => (
    <Story>
      <Story.Section title="States">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="empty">
            <DemoInputDate />
          </StoryGrid.Col>
          <StoryGrid.Col title="a date">
            <DemoInputDate defaultValue="2026-12-24" />
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled">
            <DemoInputDate disabled defaultValue="2026-12-24" />
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled, empty">
            <DemoInputDate disabled />
          </StoryGrid.Col>
          <StoryGrid.Col title="invalid">
            <DemoInputDate invalid defaultValue="2026-12-24" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Locales">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="en-US">
            <DemoInputDate locale="en-US" defaultValue="2026-12-24" />
          </StoryGrid.Col>
          <StoryGrid.Col title="de-DE">
            <DemoInputDate locale="de-DE" defaultValue="2026-12-24" />
          </StoryGrid.Col>
          <StoryGrid.Col title="sv-SE, empty">
            <DemoInputDate locale="sv-SE" />
          </StoryGrid.Col>
          <StoryGrid.Col title="own placeholder">
            <DemoInputDate locale="fr-FR" placeholder="JJ/MM/AAAA" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Widths and density">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="narrow">
            <View className="w-[160px]">
              <DemoInputDate defaultValue="2026-12-24" />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <DemoInputDate defaultValue="2026-12-24" />
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const InputDateOpenStory: ThisStory = {
  name: "InputDate Open",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Open">
        <View className="w-[320px] min-h-[480px]">
          <DemoInputDate clearable defaultValue="2026-12-24" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const opener = canvas.getByRole("button", { name: "Choose a date" });
    await userEvent.click(opener);
    const dialog = within(
      await body.findByRole("dialog", { name: "Due date" }),
    );
    await waitFor(async () => {
      await expect(
        dialog.getByRole("button", { name: /24 December/ }),
      ).toHaveFocus();
    });

    // Tab stays in the panel.
    await userEvent.tab();
    await expect(dialog.getByRole("button", { name: "Clear" })).toHaveFocus();
    await userEvent.tab();
    await expect(
      dialog.getByRole("button", { name: "December 2026, choose a year" }),
    ).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(dialog.getByRole("button", { name: "Clear" })).toHaveFocus();

    // Escape gives the focus back to the button that opened it.
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(opener).toHaveFocus();
    });
    await userEvent.keyboard("{Enter}");
    await body.findByRole("dialog", { name: "Due date" });
  },
};

export const InputDateTestsStory: ThisStory = {
  name: "InputDate Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn(), onTextErrorChange: fn(), onBlur: fn() },
  render: ({ onValueChange, onTextErrorChange, onBlur }) => (
    <Story noDarkMode>
      <Story.Section title="Typed and picked">
        <DemoInputDate
          clearable
          min="2026-01-01"
          onValueChange={onValueChange}
          onTextErrorChange={onTextErrorChange}
          onBlur={onBlur}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole("textbox", { name: "Due date" });
    const opener = canvas.getByRole("button", { name: "Choose a date" });
    await expect(input).toHaveAttribute("placeholder", "DD/MM/YYYY");

    // Written in full, the date is the value before the field is left.
    await userEvent.type(input, "24/12/2026");
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-12-24");

    // Written shorter, it is read on the way out.
    await userEvent.clear(input);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
    await userEvent.type(input, "7/4/26");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
    await userEvent.keyboard("{Enter}");
    await waitFor(async () => {
      await expect(input).toHaveValue("07/04/2026");
    });
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-04-07");

    // An impossible date stays in the field, over an empty value.
    await userEvent.clear(input);
    await userEvent.type(input, "31/02/2026");
    await expect(args.onTextErrorChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(args.onBlur).toHaveBeenCalledTimes(1);
    await expect(args.onTextErrorChange).toHaveBeenLastCalledWith("unreadable");
    await expect(input).toHaveValue("31/02/2026");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);

    await userEvent.clear(input);
    await expect(args.onTextErrorChange).toHaveBeenLastCalledWith(null);
    await userEvent.type(input, "31/12/2025{Enter}");
    await expect(args.onTextErrorChange).toHaveBeenLastCalledWith(
      "unavailable",
    );

    // A day picked replaces the text and its error.
    await userEvent.click(opener);
    const dialog = within(
      await body.findByRole("dialog", { name: "Due date" }),
    );
    await userEvent.click(dialog.getByRole("button", { name: /15 December/ }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-12-15");
    await expect(args.onTextErrorChange).toHaveBeenLastCalledWith(null);
    await expect(input).toHaveValue("15/12/2026");
    await expect(input).toHaveAttribute("aria-invalid", "false");
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).toBe(null);
    });
    await waitFor(async () => {
      await expect(opener).toHaveFocus();
    });

    await userEvent.click(opener);
    await userEvent.click(await body.findByRole("button", { name: "Clear" }));
    await expect(input).toHaveValue("");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
  },
};

interface TaskValues {
  dueDate: string | null;
}

function TaskForm({
  onSubmit,
}: {
  onSubmit: (values: TaskValues) => void;
}): ReactNode {
  const textErrorRef = useRef<PickerTextError | null>(null);
  return (
    <Form<TaskValues>
      defaultValues={{ dueDate: null }}
      render={({ control, submit, submission, requestSubmit }) => (
        <View className="gap-m w-[320px]">
          <FormField
            control={control}
            name="dueDate"
            label="Due date"
            validate={() =>
              textErrorRef.current === null || "Enter a valid date."
            }
            render={({ field, labelId, describedBy, invalid, required }) => (
              <InputDate
                ref={field.ref}
                locale="en-GB"
                today="2026-12-18"
                value={field.value}
                invalid={invalid}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                onSubmitEditing={requestSubmit}
                onTextErrorChange={(error) => {
                  textErrorRef.current = error;
                }}
              />
            )}
          />
          <FormSubmitButton
            label="Save"
            expectedDurationMs={100}
            errorToMessage={() => "The task could not be saved."}
            submission={submission}
            onPress={submit}
          />
        </View>
      )}
      onSubmit={onSubmit}
    />
  );
}

const onTaskSubmit = fn();

export const InputDateFormStory: ThisStory = {
  name: "InputDate Form",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="In a form">
        <TaskForm onSubmit={onTaskSubmit} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onTaskSubmit.mockClear();
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Due date" });
    await userEvent.type(input, "31/02/2026{Enter}");
    await canvas.findByText("Enter a valid date.");
    await expect(input).toHaveValue("31/02/2026");
    await expect(onTaskSubmit).not.toHaveBeenCalled();

    await userEvent.clear(input);
    await userEvent.type(input, "28/2/26{Enter}");
    await waitFor(async () => {
      await expect(onTaskSubmit).toHaveBeenCalled();
    });
    await expect(onTaskSubmit.mock.lastCall?.[0]).toEqual({
      dueDate: "2026-02-28",
    });
  },
};
