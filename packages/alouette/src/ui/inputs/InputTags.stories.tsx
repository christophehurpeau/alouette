import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { DensityScope } from "../containers/DensityScope";
import { Form } from "../forms/Form";
import { FormField } from "../forms/FormField";
import { FormItem } from "../forms/FormItem";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { InputTags, type InputTagsProps } from "./InputTags";
import { InputText } from "./InputText";

type ThisStory = StoryObj<typeof InputTags>;

type ForcedState = NonNullable<InputTagsProps["forceStyle"]>;
type InputState = ForcedState | "disabled" | "invalid";

interface StateColProps extends Pick<
  InputTagsProps,
  "defaultValues" | "placeholder"
> {
  state: InputState | undefined;
}

function StateCol({ state, ...props }: StateColProps): ReactNode {
  const title = state ?? "Default";
  return (
    <StoryGrid.Col title={title}>
      <View className="w-[300px]">
        <InputTags
          aria-label={title}
          disabled={state === "disabled"}
          invalid={state === "invalid"}
          forceStyle={
            state === "disabled" || state === "invalid" ? undefined : state
          }
          {...props}
        />
      </View>
    </StoryGrid.Col>
  );
}

function StateRow(props: Omit<StateColProps, "state">): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      <StateCol state={undefined} {...props} />
      <StateCol state="hover" {...props} />
      <StateCol state="focus" {...props} />
      <StateCol state="press" {...props} />
      <StateCol state="disabled" {...props} />
      <StateCol state="invalid" {...props} />
    </StoryGrid.Row>
  );
}

const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+$/.test(value);

interface KeywordsValues {
  keywords: string[];
}

// What an app wires: the same render params as an `InputText`.
function InputTagsFormDemo(): ReactNode {
  return (
    <Form<KeywordsValues>
      defaultValues={{ keywords: [] }}
      render={({ control }) => (
        <FormField
          control={control}
          name="keywords"
          label="Topics"
          validate={(keywords) =>
            keywords.length > 0 ? undefined : "Add at least one topic."
          }
          render={({ field, labelId, describedBy, invalid, required }) => (
            <InputTags
              ref={field.ref}
              values={field.value}
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              aria-required={required}
              invalid={invalid}
              onValuesChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      )}
      onSubmit={() => {}}
    />
  );
}

export default {
  title: "alouette/Inputs/InputTags",
  component: InputTags,
  parameters: {
    componentSubtitle: "Several free texts in one field, each a removable chip",
  },
  argTypes: {
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    maxValues: { control: "number" },
    allowDuplicates: { control: "boolean" },
  },
} satisfies Meta<typeof InputTags>;

export const PreviewInputTagsStory: ThisStory = {
  name: "InputTags Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "Keywords",
    placeholder: "Add a keyword",
    defaultValues: ["design system", "react native"],
  },
  render: (args) => <InputTags {...args} />,
};

export const VariantsInputTagsStory: ThisStory = {
  name: "InputTags Variants",
  render: () => (
    <Story>
      <Story.Section title="States">
        <StateRow placeholder="Add a keyword" />
        <StateRow defaultValues={["ui", "web"]} />
      </Story.Section>

      <Story.Section withSurface title="Beside an InputText">
        <InputText aria-label="Title" defaultValue="alouette" />
        <InputTags aria-label="Keywords" defaultValues={["design system"]} />
        <InputTags aria-label="Labels" placeholder="Add a label" />
      </Story.Section>

      <Story.Section title="Wrapping">
        <View className="w-[320px]">
          <InputTags
            aria-label="Topics"
            defaultValues={[
              "ui",
              "design system",
              "react native",
              "accessibility",
              "web",
              "theming",
              "dark mode",
            ]}
          />
        </View>
      </Story.Section>

      <Story.Section title="Long value">
        <View className="w-[320px]">
          <InputTags
            aria-label="Repositories"
            defaultValues={[
              "alouette",
              "christophehurpeau/alouette-design-system-documentation",
            ]}
          />
        </View>
      </Story.Section>

      <Story.Section title="Max reached">
        <View className="w-[320px] gap-m">
          <InputTags
            aria-label="Two labels"
            maxValues={2}
            defaultValues={["bug", "good first issue"]}
          />
          <InputTags
            aria-label="Three labels"
            maxValues={3}
            defaultValues={["bug", "good first issue", "documentation"]}
          />
        </View>
      </Story.Section>

      <Story.Section title="Invalid in a FormItem">
        <View className="w-[320px]">
          <FormItem
            required
            label="Recipients"
            error="octo-org is not an email address."
            render={({ labelId, describedBy, invalid, required }) => (
              <InputTags
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
                defaultValues={["hello@alouette.example", "octo-org"]}
              />
            )}
          />
        </View>
      </Story.Section>

      <Story.Section title="Disabled">
        <View className="w-[320px]">
          <InputTags
            disabled
            aria-label="Locked topics"
            defaultValues={["ui", "design system", "react native", "web"]}
          />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <View className="w-[320px]">
            <InputTags
              aria-label="Compact topics"
              defaultValues={["ui", "design system", "react native", "web"]}
            />
          </View>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

export const RejectedInputTagsStory: ThisStory = {
  name: "InputTags Rejected Text",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Rejected text">
        <View className="w-[320px]">
          <InputTags
            aria-label="Recipients"
            inputMode="email"
            validate={isEmail}
            defaultValues={["hello@alouette.example"]}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Recipients" });

    // Refused, the text stays in the field, which says so until it is edited.
    await userEvent.type(input, "octo-org{Enter}");
    await expect(input).toHaveValue("octo-org");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
    await userEvent.type(input, "@");
    await expect(input).toHaveAttribute("aria-invalid", "false");

    // A comma ends the value without staying in the text.
    await userEvent.type(input, ",");
    await expect(input).toHaveValue("octo-org@");
    await expect(input).toHaveAttribute("aria-invalid", "true");
  },
};

function ControlledTags({
  "aria-label": ariaLabel,
}: Required<Pick<InputTagsProps, "aria-label">>): ReactNode {
  const [values, setValues] = useState<string[]>(["alouette"]);
  return (
    <InputTags
      aria-label={ariaLabel}
      values={values}
      onValuesChange={setValues}
    />
  );
}

export const TestsInputTagsStory: ThisStory = {
  name: "InputTags Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValuesChange: fn(), onBlur: fn() },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <InputTags
          aria-label="Keywords"
          placeholder="Add a keyword"
          {...args}
        />
      </Story.Section>
      <Story.Section title="Controlled">
        <ControlledTags aria-label="Organizations" />
      </Story.Section>
      <Story.Section title="Max reached">
        <InputTags
          aria-label="Labels"
          maxValues={2}
          defaultValues={["bug"]}
          removeLabel={(value) => `Retirer ${value}`}
        />
      </Story.Section>
      <Story.Section title="Duplicates allowed">
        <InputTags
          allowDuplicates
          aria-label="Notes"
          defaultValues={["do", "re"]}
        />
      </Story.Section>
      <Story.Section title="Disabled">
        <InputTags disabled aria-label="Locked" defaultValues={["sound"]} />
      </Story.Section>
      <Story.Section title="Form">
        <InputTagsFormDemo />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    const readValues = (name: string): (string | null)[] => {
      const list = canvas.queryByRole("list", { name });
      if (!list) return [];
      return within(list)
        .getAllByRole("listitem")
        .map((item) => item.textContent);
    };

    await step("the empty field is one control high", async () => {
      const frame = input.parentElement!;
      await expect(frame.getBoundingClientRect().height).toBe(44);
      await expect(canvas.queryByRole("list", { name: "Keywords" })).toBeNull();
    });

    await step("Enter and a comma add what is typed, trimmed", async () => {
      await userEvent.type(input, " design system {Enter}");
      await expect(readValues("Keywords")).toEqual(["design system"]);
      await expect(input).toHaveValue("");
      await expect(input).toHaveFocus();
      await userEvent.type(input, "web,");
      await expect(readValues("Keywords")).toEqual(["design system", "web"]);
      await expect(args.onValuesChange).toHaveBeenLastCalledWith([
        "design system",
        "web",
      ]);

      // Nothing typed, nothing added.
      await userEvent.type(input, "  {Enter},");
      await expect(args.onValuesChange).toHaveBeenCalledTimes(2);
      await expect(input).toHaveAttribute("aria-invalid", "false");
    });

    await step("a line of tags keeps the height, and its targets", async () => {
      await expect(input.parentElement!.getBoundingClientRect().height).toBe(
        44,
      );
      const target = canvas
        .getByRole("button", { name: "Remove web" })
        .getBoundingClientRect();
      await expect(target.height).toBe(44);
      await expect(target.width).toBe(44);
    });

    await step("a pasted list adds each of its values", async () => {
      await userEvent.click(input);
      await userEvent.paste("ui, native");
      await expect(readValues("Keywords")).toEqual([
        "design system",
        "web",
        "ui",
        "native",
      ]);
      await userEvent.paste("ios\nandroid\n");
      await expect(readValues("Keywords").slice(4)).toEqual(["ios", "android"]);
      await expect(input).toHaveValue("");
    });

    await step("a duplicate is rejected and stays in the text", async () => {
      await userEvent.type(input, "web{Enter}");
      await expect(readValues("Keywords")).toHaveLength(6);
      await expect(input).toHaveValue("web");
      await expect(input).toHaveAttribute("aria-invalid", "true");
      await userEvent.clear(input);
      await expect(input).toHaveAttribute("aria-invalid", "false");
    });

    await step("leaving the field adds what is typed", async () => {
      await userEvent.type(input, "macos");
      await userEvent.tab();
      await expect(input).not.toHaveFocus();
      await expect(readValues("Keywords").at(-1)).toBe("macos");
      await expect(args.onBlur).toHaveBeenCalled();
    });

    await step("a press on the field focuses the input", async () => {
      await userEvent.click(canvas.getByText("design system"));
      await expect(input).toHaveFocus();
    });

    await step("removed by a click, the focus takes its place", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Remove web" }));
      await expect(readValues("Keywords")).not.toContain("web");
      await waitFor(() =>
        expect(canvas.getByRole("button", { name: "Remove ui" })).toHaveFocus(),
      );
    });

    await step("removed by the keyboard", async () => {
      await userEvent.keyboard("{Enter}");
      await expect(readValues("Keywords")).not.toContain("ui");
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Remove native" }),
        ).toHaveFocus(),
      );
      await userEvent.keyboard("{Delete}");
      await expect(readValues("Keywords")).toEqual([
        "design system",
        "ios",
        "android",
        "macos",
      ]);
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Remove ios" }),
        ).toHaveFocus(),
      );
    });

    await step("Backspace selects the last tag, then removes it", async () => {
      await userEvent.click(input);
      // Held, it stops at the start of the text.
      await userEvent.keyboard("ab{Backspace>4/}");
      await expect(input).toHaveValue("");
      await expect(input).toHaveFocus();
      await userEvent.keyboard("{Backspace}");
      await expect(
        canvas.getByRole("button", { name: "Remove macos" }),
      ).toHaveFocus();
      await expect(readValues("Keywords")).toHaveLength(4);
      await userEvent.keyboard("{Backspace}");
      await expect(readValues("Keywords")).toEqual([
        "design system",
        "ios",
        "android",
      ]);
      // The last one gone, the next value is typed.
      await waitFor(() => expect(input).toHaveFocus());
    });

    await step("controlled", async () => {
      const controlled = canvas.getByRole("textbox", { name: "Organizations" });
      await userEvent.type(controlled, "octo-org{Enter}");
      await expect(readValues("Organizations")).toEqual([
        "alouette",
        "octo-org",
      ]);
      await userEvent.click(
        canvas.getByRole("button", { name: "Remove alouette" }),
      );
      await expect(readValues("Organizations")).toEqual(["octo-org"]);
    });

    await step("maxValues", async () => {
      const labels = canvas.getByRole("textbox", { name: "Labels" });
      await userEvent.click(labels);
      await userEvent.paste("docs, perf");
      await expect(readValues("Labels")).toEqual(["bug", "docs"]);
      await expect(labels).toHaveValue("perf");
      // The text over the limit can be cleared, and no other typed.
      await userEvent.clear(labels);
      await expect(labels).toHaveAttribute("readonly");
      await expect(labels).toHaveFocus();
      await userEvent.click(
        canvas.getByRole("button", { name: "Retirer bug" }),
      );
      await expect(labels).not.toHaveAttribute("readonly");
    });

    await step("allowDuplicates", async () => {
      const notes = canvas.getByRole("textbox", { name: "Notes" });
      await userEvent.type(notes, "do{Enter}");
      await expect(readValues("Notes")).toEqual(["do", "re", "do"]);
      await userEvent.click(
        canvas.getAllByRole("button", { name: "Remove do" })[0]!,
      );
      await expect(readValues("Notes")).toEqual(["re", "do"]);
    });

    await step("disabled", async () => {
      const locked = canvas.getByRole("textbox", { name: "Locked" });
      await expect(locked).toBeDisabled();
      const remove = canvas.getByRole("button", { name: "Remove sound" });
      await expect(remove).toHaveAttribute("aria-disabled", "true");
      await userEvent.click(remove, { pointerEventsCheck: 0 });
      await expect(readValues("Locked")).toEqual(["sound"]);
    });

    await step("in a form", async () => {
      const formInput = canvas.getByRole("textbox", { name: "Topics" });
      await userEvent.click(formInput);
      await userEvent.tab();
      await waitFor(() =>
        expect(canvas.getByText("Add at least one topic.")).toBeVisible(),
      );
      await expect(formInput).toHaveAttribute("aria-invalid", "true");
      await userEvent.click(canvas.getByText("Topics"));
      await expect(formInput).toHaveFocus();
      await userEvent.keyboard("ui{Enter}");
      await expect(formInput).toHaveAttribute("aria-invalid", "false");
      await expect(formInput).toHaveFocus();
    });
  },
};
