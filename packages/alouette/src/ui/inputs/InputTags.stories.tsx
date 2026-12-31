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
type Variant = NonNullable<InputTagsProps["variant"]>;

interface StateColProps extends Pick<
  InputTagsProps,
  "defaultValues" | "placeholder" | "variant"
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

const states = [undefined, "hover", "focus", "press", "disabled"] as const;

const topics = [
  "ui",
  "design system",
  "react native",
  "accessibility",
  "web",
  "theming",
  "dark mode",
];

interface VariantSectionsProps {
  variant: Variant;
}

function VariantSections({ variant }: VariantSectionsProps): ReactNode {
  return (
    <>
      <Story.Section title={`States, ${variant}`}>
        <StoryGrid.Row flexWrap>
          {states.map((state) => (
            <StateCol
              key={state ?? "default"}
              variant={variant}
              state={state}
              placeholder="Add a keyword"
              defaultValues={["ui", "web"]}
            />
          ))}
          {/* At rest, only the input of an `inline` one shows it. */}
          {variant === "field" ? (
            <StateCol
              state="invalid"
              placeholder="Add a keyword"
              defaultValues={["ui", "web"]}
            />
          ) : null}
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section withSurface title={`Beside an InputText, ${variant}`}>
        <InputText aria-label="Title" defaultValue="alouette" />
        <InputTags
          variant={variant}
          aria-label="Keywords"
          placeholder="Add a keyword"
          defaultValues={["design system"]}
        />
        <InputTags
          variant={variant}
          aria-label="Labels"
          placeholder="Add a label"
        />
      </Story.Section>

      <Story.Section title={`Wrapping, ${variant}`}>
        <View className="w-[320px]">
          <InputTags
            variant={variant}
            aria-label="Topics"
            placeholder="Add a topic"
            defaultValues={topics}
          />
        </View>
      </Story.Section>

      <Story.Section title={`Long texts, ${variant}`}>
        <View className="w-[320px]">
          <InputTags
            variant={variant}
            aria-label="Repositories"
            placeholder="Add a repository, with the name of its organization"
            addLabel={variant === "inline" ? "Add a repository" : undefined}
            defaultValues={[
              "alouette",
              "christophehurpeau/alouette-design-system-documentation",
            ]}
          />
        </View>
      </Story.Section>

      <Story.Section title={`Max reached, ${variant}`}>
        <View className="w-[320px] gap-m">
          <InputTags
            variant={variant}
            aria-label="One label"
            maxValues={1}
            defaultValues={["bug"]}
          />
          <InputTags
            variant={variant}
            aria-label="Three labels"
            maxValues={3}
            defaultValues={["bug", "good first issue", "documentation"]}
          />
        </View>
      </Story.Section>

      <Story.Section title={`Duplicates allowed, ${variant}`}>
        <View className="w-[320px]">
          <InputTags
            allowDuplicates
            variant={variant}
            aria-label="Notes"
            placeholder="Add a note"
            defaultValues={["do", "re", "do"]}
          />
        </View>
      </Story.Section>

      <Story.Section title={`Invalid in a FormItem, ${variant}`}>
        <View className="w-[320px]">
          <FormItem
            required
            label="Recipients"
            error="Add at least three recipients."
            render={({ labelId, describedBy, invalid, required }) => (
              <InputTags
                variant={variant}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
                placeholder="Add an address"
                defaultValues={["hello@alouette.example"]}
              />
            )}
          />
        </View>
      </Story.Section>

      <Story.Section title={`Compact density, ${variant}`}>
        <DensityScope density="compact">
          <View className="w-[320px]">
            <InputTags
              variant={variant}
              aria-label="Compact topics"
              placeholder="Add a topic"
              defaultValues={topics}
            />
          </View>
        </DensityScope>
      </Story.Section>
    </>
  );
}

const validateEmail = (value: string): string | undefined =>
  /^[^\s@]+@[^\s@]+$/.test(value)
    ? undefined
    : `${value} is not an email address.`;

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
    componentSubtitle: "Several free texts, each a removable tag",
  },
  argTypes: {
    variant: { control: "select", options: ["field", "inline"] },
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
      <VariantSections variant="field" />
      <VariantSections variant="inline" />
    </Story>
  ),
};

export const RefusedInputTagsStory: ThisStory = {
  name: "InputTags Refused Text",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Refused text">
        <View className="w-[320px] gap-l">
          <InputTags
            aria-label="Recipients"
            inputMode="email"
            validate={validateEmail}
            defaultValues={["hello@alouette.example"]}
          />
          <InputTags aria-label="Keywords" defaultValues={["ui", "web"]} />
          <InputTags
            aria-label="Labels"
            maxValues={2}
            defaultValues={["bug"]}
          />
          <InputTags
            variant="inline"
            aria-label="Topics"
            addLabel="Add a topic"
            defaultValues={["ui", "web"]}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Recipients" });

    // Refused, the text stays in the field over the reason, until it is edited.
    await userEvent.type(input, "octo-org{Enter}");
    await expect(input).toHaveValue("octo-org");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(
      "octo-org is not an email address.",
    );
    await userEvent.type(input, "@");
    await expect(input).toHaveAttribute("aria-invalid", "false");
    await expect(input).not.toHaveAccessibleDescription();

    // A comma ends the value without staying in the text.
    await userEvent.type(input, ",");
    await expect(input).toHaveValue("octo-org@");
    await expect(input).toHaveAttribute("aria-invalid", "true");

    const keywords = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(keywords, "web{Enter}");
    await expect(keywords).toHaveAccessibleDescription(
      "web is already in the list.",
    );

    const labels = canvas.getByRole("textbox", { name: "Labels" });
    await userEvent.click(labels);
    await userEvent.paste("docs, perf");
    await expect(labels).toHaveValue("perf");
    await expect(labels).toHaveAccessibleDescription(
      "The list is limited to 2.",
    );

    await userEvent.click(canvas.getByRole("button", { name: "Add a topic" }));
    const topic = canvas.getByRole("textbox", { name: "Topics" });
    await userEvent.type(topic, "ui{Enter}");
    await expect(topic).toHaveAccessibleDescription(
      "ui is already in the list.",
    );
    await waitFor(() =>
      expect(canvas.getByText("ui is already in the list.")).toBeVisible(),
    );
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
      <Story.Section title="Refused list">
        <InputTags aria-label="Recipients" validate={validateEmail} />
      </Story.Section>
      <Story.Section title="Inline">
        <InputTags
          variant="inline"
          aria-label="Topics of the issue"
          addLabel="Add a topic"
          maxValues={3}
          defaultValues={["bug"]}
        />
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

    await step("an empty field has no list", async () => {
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

    await step("the target of a tag stops at the chip above", async () => {
      const target = canvas
        .getByRole("button", { name: "Remove web" })
        .getBoundingClientRect();
      await expect(target.height).toBe(44);
      await expect(target.width).toBe(44);
    });

    await step("the button adds what is typed", async () => {
      const add = within(input.parentElement!).getByRole("button", {
        name: "Add",
      });
      await expect(add).toHaveAttribute("aria-disabled", "true");
      await userEvent.type(input, "css");
      await userEvent.click(add);
      await expect(readValues("Keywords")).toEqual([
        "design system",
        "web",
        "css",
      ]);
      await expect(input).toHaveValue("");
      await expect(input).toHaveFocus();
      await userEvent.click(canvas.getByRole("button", { name: "Remove css" }));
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
      await userEvent.keyboard("{Enter}");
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
      // The last one gone, the next value is typed.
      await userEvent.click(
        canvas.getByRole("button", { name: "Remove octo-org" }),
      );
      await waitFor(() => expect(controlled).toHaveFocus());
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
      await expect(labels).toHaveAttribute("placeholder", "2 of 2");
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
      await waitFor(() =>
        expect(canvas.getByRole("button", { name: "Remove re" })).toHaveFocus(),
      );
    });

    await step("a list pasted over a refused one is added", async () => {
      const recipients = canvas.getByRole("textbox", { name: "Recipients" });
      await userEvent.type(recipients, "ada{Enter}");
      await userEvent.clear(recipients);
      await userEvent.paste("ada, bob");
      await expect(recipients).toHaveValue("ada, bob");
      await userEvent.tripleClick(recipients);
      await userEvent.paste("ada@octo-org, bob@octo-org");
      await expect(readValues("Recipients")).toEqual([
        "ada@octo-org",
        "bob@octo-org",
      ]);
      await expect(recipients).toHaveAttribute("aria-invalid", "false");
    });

    await step("inline", async () => {
      const name = "Topics of the issue";
      const getAdd = (): HTMLElement =>
        canvas.getByRole("button", { name: "Add a topic" });
      await expect(canvas.queryByRole("textbox", { name })).toBeNull();

      // Escape drops what is typed.
      await userEvent.click(getAdd());
      await expect(canvas.getByRole("textbox", { name })).toHaveFocus();
      await userEvent.keyboard("docs{Escape}");
      await waitFor(() => expect(getAdd()).toHaveFocus());
      await expect(readValues(name)).toEqual(["bug"]);

      // Leaving the input adds it, and closes.
      await userEvent.keyboard("{Enter}");
      await userEvent.keyboard("docs");
      await userEvent.tab();
      await expect(readValues(name)).toEqual(["bug", "docs"]);
      await expect(canvas.queryByRole("textbox", { name })).toBeNull();

      // Enter keeps the input for the next one, until there is no room.
      await userEvent.click(
        canvas.getByRole("button", { name: "Remove docs" }),
      );
      await userEvent.click(getAdd());
      await userEvent.keyboard("docs{Enter}");
      await expect(canvas.getByRole("textbox", { name })).toHaveFocus();
      await userEvent.keyboard("perf{Enter}");
      await expect(readValues(name)).toEqual(["bug", "docs", "perf"]);
      await expect(canvas.queryByRole("textbox", { name })).toBeNull();
      await waitFor(() =>
        expect(canvas.getByText("3 of 3").parentElement).toHaveFocus(),
      );

      // Room again: the button comes back, the focus stays with the tags.
      await userEvent.click(canvas.getByRole("button", { name: "Remove bug" }));
      await expect(getAdd()).toBeVisible();
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Remove docs" }),
        ).toHaveFocus(),
      );
      await expect(canvas.queryByText("3 of 3")).toBeNull();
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
