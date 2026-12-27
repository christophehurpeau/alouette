import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import {
  type Control,
  Controller,
  useFieldArray,
  useWatch,
} from "react-hook-form";
import { ReducedMotionContext } from "../../core/ReducedMotionContext";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { ConfirmationMessage } from "../feedback/Message";
import { InputText } from "../inputs/InputText";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { Form } from "./Form";
import { FormField } from "./FormField";
import { FormFieldArray } from "./FormFieldArray";
import { FormSubmitButton } from "./FormSubmitButton";

interface GuestListValues {
  guests: { value: string }[];
}

interface GuestListFormProps {
  minSize?: number;
  details?: string;
  defaultGuests?: string[];
}

function GuestListForm({
  minSize,
  details,
  defaultGuests = [],
}: GuestListFormProps): ReactNode {
  const [submitted, setSubmitted] = useState<string[] | null>(null);

  return (
    <>
      <Form<GuestListValues>
        defaultValues={{
          guests: defaultGuests.map((value) => ({ value })),
        }}
        render={({ control, submit, submission }) => (
          <View className="gap-l">
            <FormFieldArray
              control={control}
              name="guests"
              label="Guests"
              details={details}
              emptyValue={{ value: "" }}
              minSize={minSize}
              addLabel="Add guest"
              removeLabel={(itemLabel) => `Remove ${itemLabel}`}
              render={({ name, label }) => (
                <FormField
                  control={control}
                  name={`${name}.value`}
                  label={label}
                  required="Guest name is required."
                  render={({
                    field,
                    labelId,
                    describedBy,
                    invalid,
                    required,
                  }) => (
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
              )}
            />
            <FormSubmitButton
              expectedDurationMs={1000}
              label="Save"
              errorToMessage={() => "Please fix the errors above."}
              submission={submission}
              onPress={submit}
            />
          </View>
        )}
        onSubmit={(values) => {
          setSubmitted(values.guests.map((guest) => guest.value));
        }}
      />
      {submitted ? (
        <ConfirmationMessage>
          Saved {submitted.length} guest(s): {submitted.join(", ")}
        </ConfirmationMessage>
      ) : null}
    </>
  );
}

interface PeopleValues {
  people: { firstName: string; lastName: string }[];
}

interface PeopleFormProps {
  defaultPeople?: { firstName: string; lastName: string }[];
}

function PeopleForm({ defaultPeople = [] }: PeopleFormProps): ReactNode {
  return (
    <Form<PeopleValues>
      defaultValues={{ people: defaultPeople }}
      render={({ control }) => (
        <FormFieldArray
          control={control}
          name="people"
          label="People"
          details="Each row is a { firstName, lastName } object."
          emptyValue={{ firstName: "", lastName: "" }}
          addLabel="Add person"
          render={({ name, label }) => (
            <Box className="surface surface-xs">
              <View className="flex-row gap-xs">
                <View className="grow shrink basis-0">
                  <FormField
                    control={control}
                    name={`${name}.firstName`}
                    label={`${label} first name`}
                    required="First name is required."
                    render={({
                      field,
                      labelId,
                      describedBy,
                      invalid,
                      required,
                    }) => (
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
                </View>
                <View className="grow shrink basis-0">
                  <FormField
                    control={control}
                    name={`${name}.lastName`}
                    label={`${label} last name`}
                    render={({
                      field,
                      labelId,
                      describedBy,
                      invalid,
                      required,
                    }) => (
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
                </View>
              </View>
            </Box>
          )}
        />
      )}
      onSubmit={() => {}}
    />
  );
}

interface RawGuestValues {
  guests: string[];
}

interface RawGuestListFormProps {
  defaultGuests?: string[];
}

interface RawGuestFieldsProps {
  control: Control<RawGuestValues>;
}

function RawGuestFields({ control }: RawGuestFieldsProps): ReactNode {
  // Disable adding another row while the last one is still empty, so the list
  // can't grow into a trail of blank inputs.
  const guests = useWatch({ control, name: "guests" });
  const lastIsEmpty = guests.at(-1)?.trim().length === 0;

  return (
    <FormFieldArray
      control={control}
      name="guests"
      label="Guests"
      details="Each row is a raw string, bound directly to the item path."
      emptyValue=""
      addLabel="Add guest"
      disableAdd={lastIsEmpty}
      render={({ name, label }) => (
        <Controller
          control={control}
          name={name}
          render={({ field }) => (
            <InputText
              ref={field.ref}
              value={field.value}
              aria-label={label}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      )}
    />
  );
}

function RawGuestListForm({
  defaultGuests = [],
}: RawGuestListFormProps): ReactNode {
  return (
    <Form<RawGuestValues>
      defaultValues={{ guests: defaultGuests }}
      render={({ control }) => <RawGuestFields control={control} />}
      onSubmit={() => {}}
    />
  );
}

type ThisStory = StoryObj<typeof FormFieldArray>;

export default {
  title: "alouette/Forms/FormFieldArray",
  component: FormFieldArray,
  parameters: {
    componentSubtitle:
      "A repeatable list of object fields backed by react-hook-form's useFieldArray. Must be used inside <Form>. Owns only the array label, the indented grouping, and add/remove buttons — `render` composes each item's own FormField(s) from the item path, so it stays agnostic about what an item contains.",
  },
} satisfies Meta<typeof FormFieldArray>;

export const FormFieldArrayPreviewStory: ThisStory = {
  name: "FormFieldArray Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: () => (
    <GuestListForm
      minSize={1}
      details="At least one guest is required."
      defaultGuests={["Ada Lovelace"]}
    />
  ),
};

export const FormFieldArrayVariantsStory: ThisStory = {
  name: "FormFieldArray Variants",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="No minimum — the list can be emptied entirely">
        <GuestListForm />
      </Story.Section>

      <Story.Section title="minSize=1 — one seeded item that cannot be removed">
        <GuestListForm
          minSize={1}
          details="At least one guest is required."
          defaultGuests={["Ada Lovelace"]}
        />
      </Story.Section>

      <Story.Section title="minSize=2 — padded to two non-removable items on mount">
        <GuestListForm
          minSize={2}
          details="At least two guests are required."
        />
      </Story.Section>

      <Story.Section title="Multi-field object item — several FormFields per row">
        <PeopleForm
          defaultPeople={[{ firstName: "Ada", lastName: "Lovelace" }]}
        />
      </Story.Section>

      <Story.Section title="Raw string[] item — render binds to the item path directly">
        <RawGuestListForm defaultGuests={["Ada Lovelace"]} />
      </Story.Section>
    </Story>
  ),
};

export const Tests: ThisStory = {
  name: "FormFieldArray Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <GuestListForm minSize={1} defaultGuests={["Ada Lovelace"]} />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The first item is seeded and cannot be removed (minSize={1}).
    const firstGuest = canvas.getByLabelText("Guests 1");
    await expect(firstGuest).toHaveDisplayValue("Ada Lovelace");
    await expect(
      canvas.queryByRole("button", { name: "Remove Guests 1" }),
    ).toBeNull();

    // Adding a row appends an empty, removable item.
    await userEvent.click(canvas.getByRole("button", { name: "Add guest" }));
    const secondGuest = canvas.getByLabelText("Guests 2");
    await expect(secondGuest).toHaveDisplayValue("");

    // Leaving an item empty reports a per-item error once it is touched.
    await userEvent.click(secondGuest);
    await userEvent.tab();
    await waitFor(() =>
      expect(canvas.getByText("Guest name is required.")).toBeVisible(),
    );

    // Removing the offending row drops it and clears its error.
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove Guests 2" }),
    );
    await expect(canvas.queryByLabelText("Guests 2")).toBeNull();
    await waitFor(() =>
      expect(canvas.queryByText("Guest name is required.")).toBeNull(),
    );
    // The pressed button left with its row; the first row has none, so the
    // focus lands on the add button rather than on the page.
    await expect(
      canvas.getByRole("button", { name: "Add guest" }),
    ).toHaveFocus();

    // The remaining valid item submits.
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      await expect(
        canvas.getByText("Saved 1 guest(s): Ada Lovelace"),
      ).toBeVisible();
    });
  },
};

export const GroupAndFocusTests: ThisStory = {
  name: "FormFieldArray group and focus Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <GuestListForm details="Invite whoever you like." />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The list is a group named by the label and described by `details`.
    const group = canvas.getByRole("group", { name: "Guests" });
    await expect(group).toHaveAccessibleDescription("Invite whoever you like.");

    const addButton = canvas.getByRole("button", { name: "Add guest" });
    await userEvent.click(addButton);
    await userEvent.click(addButton);
    await userEvent.click(addButton);
    const thirdRemove = canvas.getByRole("button", {
      name: "Remove Guests 3",
    });

    // Removing a row hands the focus to the remove button taking its place…
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove Guests 2" }),
    );
    await expect(thirdRemove).toHaveFocus();
    await expect(thirdRemove).toHaveAccessibleName("Remove Guests 2");

    // …to the one before it when it was the last row…
    await userEvent.keyboard("{Enter}");
    await expect(
      canvas.getByRole("button", { name: "Remove Guests 1" }),
    ).toHaveFocus();

    // …and to the add button once the list is empty.
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByLabelText("Guests 1")).toBeNull();
    await expect(addButton).toHaveFocus();
  },
};

export const MinSizeTests: ThisStory = {
  name: "FormFieldArray minSize Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <GuestListForm />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Add guest" }));
    await waitFor(() =>
      expect(canvas.getByLabelText("Guests 1")).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Add guest" }));
    await waitFor(() =>
      expect(canvas.getByLabelText("Guests 2")).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Add guest" }));
    await waitFor(() =>
      expect(canvas.getByLabelText("Guests 3")).toBeVisible(),
    );
    await expect(canvas.queryByLabelText("Guests 4")).toBeNull();
  },
};

export const MultiFieldTests: ThisStory = {
  name: "FormFieldArray multi-field Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <PeopleForm />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Add person" }));
    await waitFor(() =>
      expect(canvas.getByLabelText("People 1 first name")).toBeVisible(),
    );
    await waitFor(() =>
      expect(canvas.getByLabelText("People 1 last name")).toBeVisible(),
    );

    await userEvent.click(canvas.getByRole("button", { name: "Add person" }));
    await waitFor(() =>
      expect(canvas.getByLabelText("People 2 first name")).toBeVisible(),
    );
    await waitFor(() =>
      expect(canvas.getByLabelText("People 2 last name")).toBeVisible(),
    );

    // Removing the second person drops both of its fields.
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove People 2" }),
    );
    await expect(canvas.queryByLabelText("People 2 first name")).toBeNull();
    await expect(canvas.queryByLabelText("People 2 last name")).toBeNull();
  },
};

export const RawStringTests: ThisStory = {
  name: "FormFieldArray raw-string Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <RawGuestListForm />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const addButton = canvas.getByRole("button", { name: "Add guest" });

    // Empty list: adding the first row is allowed.
    await userEvent.click(addButton);
    const guest = canvas.getByLabelText("Guests 1");

    // The new row is empty, so adding another is disabled until it's filled.
    await expect(addButton).toBeDisabled();

    await userEvent.type(guest, "Grace Hopper");
    await expect(guest).toHaveDisplayValue("Grace Hopper");
    await expect(addButton).toBeEnabled();

    await userEvent.click(addButton);
    await expect(canvas.getByLabelText("Guests 2")).toHaveDisplayValue("");
    await expect(addButton).toBeDisabled();
  },
};

interface ResettableGuestFieldsProps {
  control: Control<GuestListValues>;
}

function ResettableGuestFields({
  control,
}: ResettableGuestFieldsProps): ReactNode {
  const { replace } = useFieldArray({ control, name: "guests" });
  const guests = useWatch({ control, name: "guests" });
  return (
    <View className="gap-m">
      <FormFieldArray
        control={control}
        name="guests"
        label="Guests"
        emptyValue={{ value: "" }}
        addLabel="Add guest"
        render={({ name, label }) => (
          <FormField
            control={control}
            name={`${name}.value`}
            label={label}
            render={({ field, labelId }) => (
              <InputText
                ref={field.ref}
                value={field.value}
                aria-labelledby={labelId}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        )}
      />
      <Text>Values: {guests.map((guest) => guest.value).join(", ")}</Text>
      <Button
        size="sm"
        text="Replace all"
        onPress={() => {
          replace([{ value: "Edsger" }, { value: "Barbara" }]);
        }}
      />
    </View>
  );
}

function ResettableGuestListForm(): ReactNode {
  return (
    <Form<GuestListValues>
      defaultValues={{
        guests: [{ value: "Ada" }, { value: "Grace" }, { value: "Joan" }],
      }}
      render={({ control }) => <ResettableGuestFields control={control} />}
      onSubmit={() => {}}
    />
  );
}

function runningFolds(name: "collapse-in" | "collapse-out"): HTMLElement[] {
  return document
    .getAnimations()
    .flatMap((animation) =>
      animation instanceof CSSAnimation &&
      animation.animationName === name &&
      animation.effect instanceof KeyframeEffect &&
      animation.effect.target instanceof HTMLElement
        ? [animation.effect.target]
        : [],
    );
}

const removeGuest = (canvasElement: HTMLElement, index: number) =>
  userEvent.click(
    within(canvasElement).getByRole("button", {
      name: `Remove Guests ${index}`,
    }),
  );

const inputsIn = (element: Element | undefined): string[] =>
  [...(element?.querySelectorAll("input") ?? [])].map((input) => input.value);

export const RowMotionTests: ThisStory = {
  name: "FormFieldArray Row Motion Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <ResettableGuestListForm />
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Guests" });
    const addButton = canvas.getByRole("button", { name: "Add guest" });

    await step("rows there from the mount stand still", async () => {
      await expect(runningFolds("collapse-in")).toHaveLength(0);
    });

    await step("a removed row leaves the form at once", async () => {
      await userEvent.type(canvas.getByLabelText("Guests 2"), " H.");
      await removeGuest(canvasElement, 2);
      await expect(canvas.getByText("Values: Ada, Joan")).toBeInTheDocument();
      await expect(canvas.getAllByRole("textbox")).toHaveLength(2);
      await expect(canvas.queryByLabelText("Guests 3")).toBeNull();
      await expect(canvas.getByLabelText("Guests 2")).toHaveDisplayValue(
        "Joan",
      );
    });

    await step(
      "an inert copy, still showing its value, folds to nothing",
      async () => {
        const [leavingRow, ...others] = runningFolds("collapse-out");
        await expect(others).toHaveLength(0);
        await expect(inputsIn(leavingRow)).toEqual(["Grace H."]);
        await expect(leavingRow?.inert).toBe(true);
        await expect(leavingRow?.previousElementSibling).toContainElement(
          canvas.getByLabelText("Guests 1"),
        );

        finishAnimations();
        await expect(leavingRow?.getBoundingClientRect().height).toBe(0);
        const settledHeight = group.getBoundingClientRect().height;
        await waitFor(() => expect(leavingRow?.isConnected).toBe(false));
        await expect(group.getBoundingClientRect().height).toBe(settledHeight);
      },
    );

    await step("an added row unfolds, focused, without scrolling", async () => {
      await userEvent.click(addButton);
      const [row, ...others] = runningFolds("collapse-in");
      await expect(others).toHaveLength(0);
      const added = canvas.getByLabelText("Guests 3");
      await expect(row).toContainElement(added);
      await expect(added).toHaveFocus();
      await expect(row?.scrollTop).toBe(0);
      await waitFor(() =>
        expect(getComputedStyle(row!).overflowY).toBe("visible"),
      );
    });

    await step("rows removed in a row, and one added meanwhile", async () => {
      await removeGuest(canvasElement, 3);
      await removeGuest(canvasElement, 1);
      await userEvent.click(addButton);
      await userEvent.type(canvas.getByLabelText("Guests 2"), "Alan");
      await expect(canvas.getByText("Values: Joan, Alan")).toBeInTheDocument();
      await waitFor(() => expect(group.querySelector("[inert]")).toBeNull());
      await expect(canvas.getAllByRole("textbox")).toHaveLength(2);
    });

    await step("values replaced as a whole stand still", async () => {
      await waitFor(() => expect(runningFolds("collapse-in")).toHaveLength(0));
      await userEvent.click(
        canvas.getByRole("button", { name: "Replace all" }),
      );
      await expect(
        canvas.getByText("Values: Edsger, Barbara"),
      ).toBeInTheDocument();
      await expect(runningFolds("collapse-in")).toHaveLength(0);
      await expect(runningFolds("collapse-out")).toHaveLength(0);
    });
  },
};

export const RowReducedMotionTests: ThisStory = {
  name: "FormFieldArray Row Reduced Motion Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <ReducedMotionContext value>
      <Story noDarkMode>
        <ResettableGuestListForm />
      </Story>
    </ReducedMotionContext>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await removeGuest(canvasElement, 2);
    await expect(canvas.queryByDisplayValue("Grace")).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: "Add guest" }));
    await expect(canvas.getByLabelText("Guests 3")).toBeVisible();
    await expect(runningFolds("collapse-in")).toHaveLength(0);
  },
};
