import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import { type ReactNode, useRef, useState } from "react";
import { Button } from "../actions/Button";
import { Form } from "../forms/Form";
import { FormField } from "../forms/FormField";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { InputTextAutocomplete } from "./InputTextAutocomplete";
import type {
  InputTextAutocompleteHandle,
  InputTextAutocompleteProps,
} from "./InputTextAutocomplete.shared";

type ThisStory = StoryObj<typeof InputTextAutocomplete>;

function FruitAutocomplete(
  props: Omit<InputTextAutocompleteProps, "options">,
): ReactNode {
  return (
    <InputTextAutocomplete
      options={[
        { label: "Apple", value: "apple" },
        { label: "Apricot", value: "apricot" },
        { label: "Banana", value: "banana" },
        { label: "Cherry", value: "cherry" },
        { label: "Durian (sold out)", value: "durian", disabled: true },
        { label: "Elderberry", value: "elderberry" },
      ]}
      {...props}
    />
  );
}

function ControlledFruitAutocomplete(): ReactNode {
  const [value, setValue] = useState("banana");
  return (
    <View className="gap-xs">
      <FruitAutocomplete
        aria-label="Controlled fruit"
        value={value}
        onValueChange={setValue}
      />
      <Text className="font-mono text-xs text-muted">value: {value}</Text>
    </View>
  );
}

type FruitSearchBarProps = Pick<
  InputTextAutocompleteProps,
  "onSubmit" | "onValueChange"
>;

function FruitSearchBar({
  onSubmit,
  onValueChange,
}: FruitSearchBarProps): ReactNode {
  const searchRef = useRef<InputTextAutocompleteHandle>(null);
  const [submitted, setSubmitted] = useState("");
  return (
    <View className="gap-xs">
      <View className="flex-row items-center gap-xs">
        <FruitAutocomplete
          ref={searchRef}
          aria-label="Search a fruit"
          mode="search"
          icon={<MagnifyingGlassRegularIcon />}
          placeholder="Search a fruit..."
          className="flex-1"
          onValueChange={onValueChange}
          onSubmit={(inputValue) => {
            setSubmitted(inputValue);
            onSubmit?.(inputValue);
          }}
        />
        <Button
          text="Focus"
          onPress={() => {
            searchRef.current?.focus();
          }}
        />
      </View>
      <Text className="font-mono text-xs text-muted">
        submitted: {submitted}
      </Text>
    </View>
  );
}

function ReloadedSearchBar({
  onSubmit,
}: Pick<InputTextAutocompleteProps, "onSubmit">): ReactNode {
  const [reloaded, setReloaded] = useState(false);
  return (
    <View className="flex-row items-center gap-xs">
      <InputTextAutocomplete
        aria-label="Reloaded options"
        className="flex-1"
        options={reloaded ? [] : [{ label: "Apple", value: "apple" }]}
        onSubmit={onSubmit}
      />
      <Button
        text="Reload"
        onPress={() => {
          setReloaded(true);
        }}
      />
    </View>
  );
}

interface FavoriteFruitValues {
  fruit: string;
}

function FruitFormField(): ReactNode {
  return (
    <Form<FavoriteFruitValues>
      defaultValues={{ fruit: "" }}
      render={({ control }) => (
        <FormField
          control={control}
          name="fruit"
          label="Favorite fruit"
          required="Pick a fruit."
          render={({ field, labelId, describedBy, invalid, required }) => (
            <FruitAutocomplete
              ref={field.ref}
              value={field.value}
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              aria-required={required}
              invalid={invalid}
              placeholder="Search a fruit..."
              onValueChange={field.onChange}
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
  title: "alouette/Inputs/InputTextAutocomplete",
  component: InputTextAutocomplete,
  parameters: {
    componentSubtitle:
      "Text input with a filtered listbox, built on downshift.",
  },
  argTypes: {
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    emptyLabel: { control: "text" },
  },
} satisfies Meta<typeof InputTextAutocomplete>;

export const PreviewInputTextAutocompleteStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { placeholder: "Search a fruit..." },
  render: (args) => <FruitAutocomplete onValueChange={fn()} {...args} />,
};

export const Variants: ThisStory = {
  render: () => (
    <Story>
      <Story.Section title="Variants">
        {neutralAndAccents.map((accent) => (
          <Story.SubSection
            key={accent}
            withSurface
            title={accent}
            accent={accent}
          >
            <StoryGrid.Row flexWrap>
              <StoryGrid.Col title="placeholder">
                <FruitAutocomplete
                  accent={accent}
                  placeholder="Search a fruit..."
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="value">
                <FruitAutocomplete
                  accent={accent}
                  defaultValue="banana"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
              <StoryGrid.Col title="disabled">
                <FruitAutocomplete
                  disabled
                  accent={accent}
                  defaultValue="banana"
                  onValueChange={fn()}
                />
              </StoryGrid.Col>
            </StoryGrid.Row>
          </Story.SubSection>
        ))}
      </Story.Section>

      <Story.Section title="Icon">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="placeholder">
            <FruitAutocomplete
              icon={<MagnifyingGlassRegularIcon />}
              placeholder="Search a fruit..."
              onValueChange={fn()}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="value">
            <FruitAutocomplete
              icon={<MagnifyingGlassRegularIcon />}
              defaultValue="banana"
              onValueChange={fn()}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled">
            <FruitAutocomplete
              disabled
              icon={<MagnifyingGlassRegularIcon />}
              defaultValue="banana"
              onValueChange={fn()}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="invalid">
            <FruitAutocomplete
              invalid
              icon={<MagnifyingGlassRegularIcon />}
              defaultValue="banana"
              onValueChange={fn()}
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
        <Story.SubSection title="Text longer than a narrow field">
          <FruitAutocomplete
            icon={<MagnifyingGlassRegularIcon />}
            className="w-[320px]"
            defaultInputValue="A fruit with a name much longer than the field"
            onValueChange={fn()}
          />
        </Story.SubSection>
      </Story.Section>

      <Story.Section title="Search bar">
        <Story.SubSection title="icon + ref + onSubmit">
          <FruitSearchBar onSubmit={fn()} onValueChange={fn()} />
        </Story.SubSection>
      </Story.Section>

      <Story.Section title="In a FormField">
        <Story.SubSection title="value + onValueChange + onBlur from the field">
          <FruitFormField />
        </Story.SubSection>
      </Story.Section>

      <Story.Section title="Controlled">
        <Story.SubSection title="value + onValueChange">
          <ControlledFruitAutocomplete />
        </Story.SubSection>
      </Story.Section>

      <Story.Section title="Filtering">
        <Story.SubSection title="Custom filter (prefix match)">
          <FruitAutocomplete
            placeholder="Type “ap”..."
            filterOption={(option, inputValue) =>
              option.label.toLowerCase().startsWith(inputValue.toLowerCase())
            }
            onValueChange={fn()}
          />
        </Story.SubSection>
        <Story.SubSection title="Empty label">
          <FruitAutocomplete
            emptyLabel="No fruit matches"
            placeholder="Type “zzz”..."
            onValueChange={fn()}
          />
        </Story.SubSection>
      </Story.Section>
    </Story>
  ),
};

export const Tests: StoryObj<typeof InputTextAutocomplete> = {
  name: "InputTextAutocomplete Tests",
  parameters: { chromatic: { disableSnapshot: true } },

  render: () => (
    <Story noDarkMode>
      <Story.Section title="Accessibility">
        <FruitAutocomplete
          aria-label="Fruit"
          placeholder="Search a fruit..."
          emptyLabel="No fruit matches"
          onValueChange={fn()}
        />
        <ControlledFruitAutocomplete />
      </Story.Section>
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The menu is portaled out of the canvas, so it is queried from `screen`.
    const input = canvas.getByLabelText("Fruit");

    // A controlled `value` starts the field on the selected label, not empty.
    await expect(canvas.getByLabelText("Controlled fruit")).toHaveValue(
      "Banana",
    );

    await expect(input).toHaveAttribute("role", "combobox");
    await expect(input).toHaveAttribute("aria-expanded", "false");

    await userEvent.type(input, "ap");
    await expect(input).toHaveAttribute("aria-expanded", "true");

    const listbox = screen.getByRole("listbox");
    await expect(within(listbox).getAllByRole("option")).toHaveLength(2);
    await expect(input).toHaveAttribute(
      "aria-controls",
      listbox.getAttribute("id"),
    );

    await userEvent.keyboard("{ArrowDown}");
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      within(listbox).getByRole("option", { name: "Apple" }).getAttribute("id"),
    );
    await userEvent.keyboard("{Enter}");
    await expect(input).toHaveValue("Apple");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    // The press path, not the keyboard one.
    await userEvent.clear(input);
    await userEvent.type(input, "cher");
    await userEvent.click(
      within(screen.getByRole("listbox")).getByRole("option", {
        name: "Cherry",
      }),
    );
    await expect(input).toHaveValue("Cherry");
    await expect(input).toHaveAttribute("aria-expanded", "false");

    // Clicking the input reopens the menu, unfiltered by the selected label.
    await userEvent.click(input);
    const reopened = screen.getByRole("listbox");
    await expect(within(reopened).getAllByRole("option")).toHaveLength(6);

    // `aria-selected` reports the selection, not downshift's keyboard cursor —
    // that one is carried by `aria-activedescendant`.
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      within(reopened).getByRole("option", { name: "Cherry" }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(
      within(reopened).getByRole("option", { name: "Apple" }),
    ).toHaveAttribute("aria-selected", "false");

    // The pointer moves that cursor as well, so the hovered row is the only
    // highlighted one: downshift's `onMouseMove` is a DOM handler a
    // react-native-web Pressable drops, hence the row's `onHoverIn`.
    const banana = within(reopened).getByRole("option", { name: "Banana" });
    await userEvent.hover(banana);
    await waitFor(async () => {
      await expect(input).toHaveAttribute(
        "aria-activedescendant",
        banana.getAttribute("id"),
      );
    });

    await userEvent.clear(input);
    await userEvent.type(input, "durian");
    await expect(
      within(screen.getByRole("listbox")).getByRole("option", {
        name: "Durian (sold out)",
      }),
    ).toHaveAttribute("aria-disabled", "true");

    await userEvent.clear(input);
    await userEvent.type(input, "zzz");
    await expect(screen.getByText("No fruit matches")).toBeInTheDocument();
    await expect(
      within(screen.getByRole("listbox")).queryAllByRole("option"),
    ).toHaveLength(0);
    // The message is a sibling of the listbox, never a child of it.
    await expect(
      within(screen.getByRole("listbox")).queryByText("No fruit matches"),
    ).not.toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    // The text follows the keystroke in the same event: put back for a render
    // first, it would send the caret to the end before the next key.
    await userEvent.clear(input);
    await userEvent.type(input, "abcd");
    await userEvent.type(input, "XY", {
      initialSelectionStart: 2,
      initialSelectionEnd: 2,
    });
    await expect(input).toHaveValue("abXYcd");
    await userEvent.keyboard("{Escape}");
  },
};

export const SearchBarTests: ThisStory = {
  name: "InputTextAutocomplete Search Bar Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSubmit: fn(), onValueChange: fn() },

  render: ({ onSubmit, onValueChange }) => (
    <Story noDarkMode>
      <Story.Section title="Search bar">
        <FruitSearchBar onSubmit={onSubmit} onValueChange={onValueChange} />
        <ReloadedSearchBar onSubmit={onSubmit} />
      </Story.Section>
    </Story>
  ),

  play: async ({ args, canvasElement, step }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Search a fruit");

    await step("ref.focus() focuses the field", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Focus" }));
      await expect(input).toHaveFocus();
    });

    await step(
      "Enter with no option highlighted submits the text",
      async () => {
        await userEvent.keyboard("ap");
        await expect(screen.getByRole("listbox")).toBeInTheDocument();
        await userEvent.keyboard("{Enter}");
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
        await expect(args.onSubmit).toHaveBeenLastCalledWith("ap");
        await expect(args.onValueChange).not.toHaveBeenCalled();
        await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
        await expect(input).toHaveValue("ap");
        await expect(input).toHaveFocus();
      },
    );

    await step("Enter with the list closed submits again", async () => {
      await userEvent.keyboard("{Enter}");
      await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    });

    await step("Enter validating a composition does not submit", async () => {
      await fireEvent.keyDown(input, { key: "Enter", isComposing: true });
      await fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
      await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    });

    await step("Enter on a highlighted option picks it", async () => {
      await userEvent.keyboard("r{ArrowDown}{Enter}");
      await expect(args.onValueChange).toHaveBeenLastCalledWith("apricot");
      await expect(input).toHaveValue("Apricot");
      await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    });

    await step("Enter submits when nothing matches", async () => {
      await userEvent.clear(input);
      await userEvent.type(input, "zzz{Enter}");
      await expect(args.onSubmit).toHaveBeenLastCalledWith("zzz");
      await expect(input).toHaveAttribute("aria-expanded", "false");
    });

    await step(
      "Enter submits when the highlighted option is gone",
      async () => {
        const reloadedInput = canvas.getByLabelText("Reloaded options");
        await userEvent.type(reloadedInput, "a{ArrowDown}");
        // Not `userEvent.click`: the press would blur the field, which picks
        // the highlighted option.
        await fireEvent.click(canvas.getByRole("button", { name: "Reload" }));
        await expect(screen.queryByRole("option")).not.toBeInTheDocument();
        await userEvent.keyboard("{Enter}");
        await expect(args.onSubmit).toHaveBeenLastCalledWith("a");
      },
    );
  },
};

export const FormFieldTests: ThisStory = {
  name: "InputTextAutocomplete FormField Tests",
  parameters: { chromatic: { disableSnapshot: true } },

  render: () => (
    <Story noDarkMode>
      <FruitFormField />
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Favorite fruit" });
    await expect(input).toHaveAttribute("aria-invalid", "false");

    // Leaving the field marks it touched: the form validates it at once
    // rather than only on submit.
    await userEvent.click(input);
    await userEvent.tab();
    const message = await canvas.findByText("Pick a fruit.");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAttribute("aria-describedby", message.id);

    // Touched, the field revalidates on every change.
    await userEvent.type(input, "ban");
    await userEvent.click(
      within(screen.getByRole("listbox")).getByRole("option", {
        name: "Banana",
      }),
    );
    await waitFor(async () => {
      await expect(input).toHaveAttribute("aria-invalid", "false");
    });
    await waitFor(() => expect(canvas.queryByText("Pick a fruit.")).toBeNull());
  },
};
