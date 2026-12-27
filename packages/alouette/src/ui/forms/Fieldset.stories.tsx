import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import type { Control } from "react-hook-form";
import { DensityScope } from "../containers/DensityScope";
import { Checkbox } from "../inputs/Checkbox";
import { CheckboxGroup } from "../inputs/CheckboxGroup";
import { InputText } from "../inputs/InputText";
import { Radio } from "../inputs/Radio";
import { RadioGroup } from "../inputs/RadioGroup";
import { Select } from "../inputs/Select";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Fieldset } from "./Fieldset";
import { FormField } from "./FormField";
import { FormItem } from "./FormItem";
import { SimpleVForm } from "./SimpleVForm";

type ThisStory = StoryObj<typeof Fieldset>;

export default {
  title: "alouette/Forms/Fieldset",
  component: Fieldset,
  parameters: {
    componentSubtitle:
      "A named group of related fields inside a form: a legend, an optional description, and the fields, announced as one group.",
  },
} satisfies Meta<typeof Fieldset>;

interface OrderValues {
  street: string;
  city: string;
  country: string;
  speed: string;
  notifications: readonly string[];
}

interface TextFieldProps {
  control: Control<OrderValues>;
  name: "city" | "street";
  label: string;
  required?: string;
}

function TextField({
  control,
  name,
  label,
  required: requiredMessage,
}: TextFieldProps): ReactNode {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      required={requiredMessage}
      render={({ field, labelId, describedBy, invalid, required }) => (
        <InputText
          ref={field.ref}
          value={field.value}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-required={required}
          invalid={invalid}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  );
}

interface OrderFormProps {
  onSubmit?: (values: OrderValues) => void;
}

function OrderForm({ onSubmit = fn() }: OrderFormProps): ReactNode {
  return (
    <SimpleVForm<OrderValues>
      submitExpectedDurationMs={1000}
      defaultValues={{
        street: "",
        city: "",
        country: "fr",
        speed: "standard",
        notifications: ["shipped"],
      }}
      submitLabel="Place order"
      submitErrorToMessage={() => "Please fix the errors above."}
      render={({ control }) => (
        <>
          <Fieldset
            legend="Billing address"
            description="Printed on the invoice."
          >
            <TextField
              control={control}
              name="street"
              label="Street"
              required="Enter the street."
            />
            <TextField control={control} name="city" label="City" />
            <FormField
              control={control}
              name="country"
              label="Country"
              render={({ field, labelId, describedBy, invalid }) => (
                <Select
                  value={field.value}
                  aria-labelledby={labelId}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  options={[
                    { label: "France", value: "fr" },
                    { label: "Belgium", value: "be" },
                  ]}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Fieldset>
          <Fieldset legend="Delivery">
            <FormField
              control={control}
              name="speed"
              label="Speed"
              render={({ field, labelId, describedBy, invalid, required }) => (
                <RadioGroup
                  value={field.value}
                  aria-labelledby={labelId}
                  aria-describedby={describedBy}
                  aria-required={required}
                  invalid={invalid}
                  onValueChange={field.onChange}
                >
                  <Radio value="standard" label="Standard" />
                  <Radio value="express" label="Express" />
                </RadioGroup>
              )}
            />
            <FormField
              control={control}
              name="notifications"
              label="Notify me when the order is"
              render={({ field, labelId, describedBy, invalid }) => (
                <CheckboxGroup
                  values={field.value}
                  aria-labelledby={labelId}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  onValuesChange={field.onChange}
                >
                  <Checkbox value="shipped" label="Shipped" />
                  <Checkbox value="delivered" label="Delivered" />
                </CheckboxGroup>
              )}
            />
          </Fieldset>
        </>
      )}
      onSubmit={onSubmit}
    />
  );
}

function PlainField({ label }: { label: string }): ReactNode {
  return (
    <FormItem
      label={label}
      render={({ labelId }) => <InputText aria-labelledby={labelId} />}
    />
  );
}

export const FieldsetPreviewStory: ThisStory = {
  name: "Fieldset Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    legend: "Billing address",
    description: "Printed on the invoice.",
  },
  render: (args) => (
    <Fieldset {...args}>
      <PlainField label="Street" />
      <PlainField label="City" />
    </Fieldset>
  ),
};

export const FieldsetVariantsStory: ThisStory = {
  name: "Fieldset Variants",
  render: () => (
    <Story>
      <Story.Section title="Two fieldsets in a form">
        <OrderForm />
      </Story.Section>
      <Story.Section title="Long legend and description">
        <View className="w-[320px]">
          <Fieldset
            legend="Address of the person who receives the invoices"
            description="Leave it empty when the invoices go to the owner of the alouette organization."
          >
            <PlainField label="Street" />
            <PlainField label="City" />
          </Fieldset>
        </View>
      </Story.Section>
      <Story.Section title="Nested">
        <Fieldset legend="Contact">
          <PlainField label="Name" />
          <Fieldset
            legend="Emergency contact"
            className="border-l border-border-muted pb-0 pl-m"
          >
            <PlainField label="Emergency name" />
            <PlainField label="Emergency phone" />
          </Fieldset>
        </Fieldset>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <OrderForm />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

const onOrderSubmit = fn();

export const FieldsetFormTestsStory: ThisStory = {
  name: "Fieldset Form Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="In a form">
        <OrderForm onSubmit={onOrderSubmit} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onOrderSubmit.mockClear();
    const canvas = within(canvasElement);
    const billing = canvas.getByRole("group", { name: "Billing address" });
    const delivery = canvas.getByRole("group", { name: "Delivery" });

    await expect(billing).toHaveAccessibleDescription(
      "Printed on the invoice.",
    );
    await expect(delivery).not.toHaveAttribute("aria-describedby");
    // The legend is a name, not a heading that would be read a second time.
    await expect(within(billing).queryByRole("heading")).toBeNull();

    // Each field, and each group of options, keeps its own label alone.
    const street = within(billing).getByRole("textbox", { name: "Street" });
    const city = within(billing).getByRole("textbox", { name: "City" });
    await expect(
      within(billing).getByRole("combobox", { name: "Country" }),
    ).toBeVisible();
    const speed = within(delivery).getByRole("radiogroup", { name: "Speed" });
    await expect(speed).not.toHaveAttribute("aria-describedby");
    await expect(
      within(delivery).getByRole("group", {
        name: "Notify me when the order is",
      }),
    ).toBeVisible();

    // The next group stands further than two fields stand from each other.
    const fieldGap =
      within(billing).getByText("City").getBoundingClientRect().top -
      street.getBoundingClientRect().bottom;
    const fieldsetGap =
      within(delivery).getByText("Delivery").getBoundingClientRect().top -
      within(billing)
        .getByRole("combobox", { name: "Country" })
        .getBoundingClientRect().bottom;
    await expect(fieldsetGap).toBeGreaterThan(fieldGap);

    // The fields bind to the form through the fieldset.
    const submit = canvas.getByRole("button", { name: "Place order" });
    await userEvent.click(submit);
    await waitFor(() =>
      expect(street).toHaveAccessibleDescription("Enter the street."),
    );
    await expect(onOrderSubmit).not.toHaveBeenCalled();

    await userEvent.type(street, "1 rue des Alouettes");
    await userEvent.type(city, "Lyon");
    await userEvent.click(
      within(speed).getByRole("radio", { name: "Express" }),
    );
    await waitFor(() => expect(street).not.toHaveAccessibleDescription());
    await userEvent.click(submit);
    await waitFor(() => expect(onOrderSubmit).toHaveBeenCalledOnce());
    await expect(onOrderSubmit.mock.calls[0]?.[0]).toEqual({
      street: "1 rue des Alouettes",
      city: "Lyon",
      country: "fr",
      speed: "express",
      notifications: ["shipped"],
    });
  },
};

export const FieldsetNestedTestsStory: ThisStory = {
  name: "Fieldset Nested Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Fieldset legend="Contact" description="Shown to the team.">
      <PlainField label="Name" />
      <Fieldset legend="Emergency contact">
        <PlainField label="Emergency phone" />
      </Fieldset>
    </Fieldset>
  ),
  play: async ({ canvasElement }) => {
    const outer = within(canvasElement).getByRole("group", { name: "Contact" });
    const inner = within(outer).getByRole("group", {
      name: "Emergency contact",
    });

    await expect(outer).toHaveAccessibleDescription("Shown to the team.");
    await expect(inner).not.toHaveAttribute("aria-describedby");
    await expect(
      within(inner).getByRole("textbox", { name: "Emergency phone" }),
    ).toBeVisible();
    await expect(
      within(inner).queryByRole("textbox", { name: "Name" }),
    ).toBeNull();
  },
};
