import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { DensityScope } from "../containers/DensityScope";
import { FormItem } from "../forms/FormItem";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { InputNumber, type InputNumberProps } from "./InputNumber";

type ThisStory = StoryObj<typeof InputNumber>;

interface SeatsFieldProps extends Pick<
  InputNumberProps,
  "defaultValue" | "max" | "min"
> {
  error?: string;
}

function SeatsField({ error, ...props }: SeatsFieldProps): ReactNode {
  return (
    <FormItem
      required
      label="Seats"
      details="Up to 20 per organization"
      error={error}
      render={({ labelId, describedBy, invalid, required }) => (
        <InputNumber
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-required={required}
          invalid={invalid}
          {...props}
        />
      )}
    />
  );
}

function ControlledDemo({
  onValueChange,
}: Pick<InputNumberProps, "onValueChange">): ReactNode {
  const [value, setValue] = useState<number | null>(5);
  return (
    <View className="gap-xs">
      <InputNumber
        aria-label="Quantity"
        decrementLabel="Remove one"
        incrementLabel="Add one"
        min={0}
        max={99}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange?.(next);
        }}
      />
      <Text>{`Value: ${JSON.stringify(value)}`}</Text>
      <View className="flex-row flex-wrap gap-xs">
        <Button
          text="Reset"
          onPress={() => {
            setValue(5);
          }}
        />
        <Button
          text="Set to 10"
          onPress={() => {
            setValue(10);
          }}
        />
      </View>
    </View>
  );
}

export default {
  title: "alouette/Inputs/InputNumber",
  component: InputNumber,
  parameters: {
    componentSubtitle:
      "Numeric field with minus and plus buttons, for a quantity, a count or an amount.",
  },
  argTypes: {
    locale: { control: "text" },
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    decrementLabel: { control: "text" },
    incrementLabel: { control: "text" },
  },
} satisfies Meta<typeof InputNumber>;

export const InputNumberPreviewStory: ThisStory = {
  name: "InputNumber Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Quantity", defaultValue: 2, min: 0 },
  render: (args) => <InputNumber {...args} />,
};

export const InputNumberVariantsStory: ThisStory = {
  name: "InputNumber Variants",
  render: () => (
    <Story>
      <Story.Section title="States">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="Default">
            <InputNumber aria-label="Default" defaultValue={2} />
          </StoryGrid.Col>
          <StoryGrid.Col title="hover">
            <InputNumber
              aria-label="Hover"
              forceStyle="hover"
              defaultValue={2}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="focus">
            <InputNumber
              aria-label="Focus"
              forceStyle="focus"
              defaultValue={2}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="press">
            <InputNumber
              aria-label="Press"
              forceStyle="press"
              defaultValue={2}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled">
            <InputNumber disabled aria-label="Disabled" defaultValue={2} />
          </StoryGrid.Col>
          <StoryGrid.Col title="invalid">
            <InputNumber invalid aria-label="Invalid" defaultValue={2} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Empty">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="No placeholder">
            <InputNumber aria-label="Empty" />
          </StoryGrid.Col>
          <StoryGrid.Col title="Placeholder">
            <InputNumber aria-label="Placeholder" placeholder="Unlimited" />
          </StoryGrid.Col>
          <StoryGrid.Col title="Disabled">
            <InputNumber
              disabled
              aria-label="Empty disabled"
              placeholder="Unlimited"
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Bounds">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="At min">
            <InputNumber
              aria-label="At min"
              min={0}
              max={10}
              defaultValue={0}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="At max">
            <InputNumber
              aria-label="At max"
              min={0}
              max={10}
              defaultValue={10}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="Empty, with a min">
            <InputNumber aria-label="Empty with a min" min={1} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Step">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="0.1">
            <InputNumber aria-label="Step 0.1" step={0.1} defaultValue={0.2} />
          </StoryGrid.Col>
          <StoryGrid.Col title="50, negative">
            <InputNumber
              aria-label="Step 50"
              min={-500}
              step={50}
              defaultValue={-150}
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Locale">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="Unset">
            <InputNumber aria-label="No locale" step={0.5} defaultValue={2.5} />
          </StoryGrid.Col>
          <StoryGrid.Col title="en-US">
            <InputNumber
              aria-label="English"
              locale="en-US"
              step={0.5}
              defaultValue={2.5}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="fr-FR">
            <InputNumber
              aria-label="French"
              locale="fr-FR"
              step={0.5}
              defaultValue={2.5}
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Controlled">
        <ControlledDemo />
      </Story.Section>
      <Story.Section title="In a form item">
        <SeatsField defaultValue={3} min={1} max={20} />
        <SeatsField
          defaultValue={18}
          min={1}
          max={20}
          error="Only 12 seats are left."
        />
      </Story.Section>
      <Story.Section title="Narrow">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="140px">
            <InputNumber
              aria-label="Narrow"
              className="w-[140px]"
              defaultValue={12}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="140px, long value">
            <InputNumber
              aria-label="Narrow long value"
              className="w-[140px]"
              defaultValue={123_456_789.25}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="140px, long placeholder">
            <InputNumber
              aria-label="Narrow long placeholder"
              className="w-[140px]"
              placeholder="Unlimited seats"
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <View className="flex-row flex-wrap gap-xs items-center">
            <InputNumber
              aria-label="Compact"
              className="w-[160px]"
              defaultValue={2}
            />
            <Button text="Add to cart" />
          </View>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

export const InputNumberTypingTestsStory: ThisStory = {
  name: "InputNumber Typing Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn() },
  render: ({ onValueChange }) => (
    <Story noDarkMode>
      <Story.Section title="Controlled">
        <ControlledDemo onValueChange={onValueChange} />
      </Story.Section>
      <Story.Section title="Uncontrolled">
        <InputNumber aria-label="Amount" step={0.5} />
        <InputNumber aria-label="Temperature" min={-20} />
      </Story.Section>
      <Story.Section title="French">
        <InputNumber
          aria-label="Poids"
          locale="fr-FR"
          step={0.5}
          defaultValue={2.5}
          onValueChange={onValueChange}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const quantity = canvas.getByRole("spinbutton", { name: "Quantity" });
    await expect(quantity).toHaveValue("5");
    await expect(quantity).toHaveAttribute("inputmode", "numeric");

    // Typed freely, then clamped on blur.
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "500");
    await expect(quantity).toHaveValue("500");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(quantity).toHaveValue("99");
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(99);

    // Read on Enter.
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "12{Enter}");
    await expect(canvas.getByText("Value: 12")).toBeVisible();

    // Not a number: the last value comes back, and nothing is reported.
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "12abc");
    await userEvent.tab();
    await expect(quantity).toHaveValue("12");
    await expect(args.onValueChange).toHaveBeenCalledTimes(2);

    // Emptied: `null`.
    await userEvent.clear(quantity);
    await userEvent.tab();
    await expect(quantity).toHaveValue("");
    await expect(canvas.getByText("Value: null")).toBeVisible();
    await expect(quantity).not.toHaveAttribute("aria-valuenow");

    // A value set from outside replaces the text.
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
    await expect(quantity).toHaveValue("5");

    // Typed over, then replaced from outside: the text never comes back.
    // `fireEvent`, since a real press would blur the field and read the text.
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "7");
    await fireEvent.click(canvas.getByRole("button", { name: "Set to 10" }));
    await expect(quantity).toHaveValue("10");
    await fireEvent.click(canvas.getByRole("button", { name: "Reset" }));
    await expect(quantity).toHaveValue("5");
    await userEvent.tab();
    await expect(canvas.getByText("Value: 5")).toBeVisible();

    // Either decimal separator.
    const amount = canvas.getByRole("spinbutton", { name: "Amount" });
    await expect(amount).toHaveAttribute("inputmode", "decimal");
    await userEvent.type(amount, "12,75");
    await userEvent.tab();
    await expect(amount).toHaveValue("12.75");

    // Written with the separator of the locale, and read with either.
    const weight = canvas.getByRole("spinbutton", { name: "Poids" });
    await expect(weight).toHaveValue("2,5");
    await expect(weight).toHaveAttribute("aria-valuenow", "2.5");
    await userEvent.click(weight);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    await expect(weight).toHaveValue("4");
    await userEvent.clear(weight);
    await userEvent.type(weight, "3.75{Enter}");
    await expect(weight).toHaveValue("3,75");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(3.75);

    // The number pads of a phone have no minus.
    await expect(
      canvas.getByRole("spinbutton", { name: "Temperature" }),
    ).toHaveAttribute("inputmode", "text");
  },
};

export const InputNumberSteppingTestsStory: ThisStory = {
  name: "InputNumber Stepping Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Bounded">
        <InputNumber
          aria-label="Guests"
          decrementLabel="Remove a guest"
          incrementLabel="Add a guest"
          min={1}
          max={30}
          defaultValue={2}
        />
      </Story.Section>
      <Story.Section title="Fractional">
        <InputNumber
          aria-label="Weight"
          incrementLabel="Add weight"
          step={0.1}
          defaultValue={0.1}
        />
      </Story.Section>
      <Story.Section title="Empty">
        <InputNumber aria-label="Rooms" incrementLabel="Add a room" min={1} />
      </Story.Section>
      <Story.Section title="Disabled">
        <InputNumber
          disabled
          aria-label="Locked"
          decrementLabel="Remove locked"
          incrementLabel="Add locked"
          defaultValue={2}
        />
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <InputNumber
            aria-label="Compact"
            incrementLabel="Add compact"
            defaultValue={2}
          />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const guests = canvas.getByRole("spinbutton", { name: "Guests" });
    const decrement = canvas.getByRole("button", { name: "Remove a guest" });
    const increment = canvas.getByRole("button", { name: "Add a guest" });
    await expect(guests).toHaveAttribute("aria-valuemin", "1");
    await expect(guests).toHaveAttribute("aria-valuemax", "30");
    await expect(guests).toHaveAttribute("aria-valuenow", "2");

    // The buttons fill the ends of the field, and reach the touch target.
    const field = guests.getBoundingClientRect();
    await expect(field.height).toBe(44);
    for (const button of [decrement, increment]) {
      const box = button.getBoundingClientRect();
      await expect(box.width).toBe(44);
      await expect(box.height).toBe(44);
    }

    // The buttons, down to the end that disables one.
    await userEvent.click(increment);
    await expect(guests).toHaveValue("3");
    await userEvent.click(decrement);
    await userEvent.click(decrement);
    await expect(guests).toHaveValue("1");
    await expect(decrement).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(decrement);
    await expect(guests).toHaveValue("1");

    // The keyboard.
    await userEvent.click(guests);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(guests).toHaveValue("3");
    await expect(decrement).not.toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{ArrowDown}");
    await expect(guests).toHaveValue("2");
    await userEvent.keyboard("{PageUp}");
    await expect(guests).toHaveValue("12");
    await userEvent.keyboard("{PageDown}");
    await expect(guests).toHaveValue("2");
    await userEvent.keyboard("{End}");
    await expect(guests).toHaveValue("30");
    await expect(guests).toHaveAttribute("aria-valuenow", "30");
    await expect(increment).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Home}");
    await expect(guests).toHaveValue("1");

    // A press steps from the text as typed, and leaves the focus in the field.
    await userEvent.clear(guests);
    await userEvent.type(guests, "7");
    await userEvent.click(increment);
    await expect(guests).toHaveValue("8");
    await expect(guests).toHaveFocus();

    // One Tab stop: the next one is the next field.
    await userEvent.tab();
    const weight = canvas.getByRole("spinbutton", { name: "Weight" });
    await expect(weight).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(weight).toHaveValue("0.3");

    // An empty field starts at the bound closest to 0.
    const rooms = canvas.getByRole("spinbutton", { name: "Rooms" });
    await userEvent.click(canvas.getByRole("button", { name: "Add a room" }));
    await expect(rooms).toHaveValue("1");

    const locked = canvas.getByRole("spinbutton", { name: "Locked" });
    await expect(locked).toBeDisabled();
    for (const name of ["Remove locked", "Add locked"]) {
      await expect(canvas.getByRole("button", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    }

    const compact = canvas.getByRole("spinbutton", { name: "Compact" });
    await expect(compact.getBoundingClientRect().height).toBe(36);
    const compactButton = canvas
      .getByRole("button", { name: "Add compact" })
      .getBoundingClientRect();
    await expect(compactButton.width).toBe(36);
    await expect(compactButton.height).toBe(36);
  },
};
