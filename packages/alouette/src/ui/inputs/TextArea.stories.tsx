import { expect, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { TextArea, type TextAreaProps } from "./TextArea";

type ThisStory = StoryObj<typeof TextArea>;

type ForcedState = NonNullable<TextAreaProps["forceStyle"]>;
type TextAreaState = ForcedState | "disabled" | "invalid";

function StateCol({
  state,
  ...props
}: Pick<TextAreaProps, "placeholder" | "value"> & {
  state: TextAreaState | undefined;
}): ReactNode {
  if (state === "disabled") {
    return (
      <StoryGrid.Col title="disabled">
        <TextArea disabled {...props} />
      </StoryGrid.Col>
    );
  }
  if (state === "invalid") {
    return (
      <StoryGrid.Col title="invalid">
        <TextArea invalid {...props} />
      </StoryGrid.Col>
    );
  }
  return (
    <StoryGrid.Col title={state ?? "Default"}>
      <TextArea forceStyle={state} {...props} />
    </StoryGrid.Col>
  );
}

function StateRow(
  props: Pick<TextAreaProps, "placeholder" | "value">,
): ReactNode {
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

export default {
  title: "alouette/Inputs/TextArea",
  component: TextArea,
  parameters: {
    componentSubtitle: "Multi-line text input.",
  },
  argTypes: {
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    value: { control: "text" },
  },
} satisfies Meta<typeof TextArea>;

export const PreviewTextAreaStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { placeholder: "Enter text..." },
  render: (args) => <TextArea {...args} />,
};

/** One per story: all three together are taller than a capture can be. */
function AccentVariants({
  title,
  ...props
}: Pick<TextAreaProps, "placeholder" | "value"> & {
  title: string;
}): ReactNode {
  return (
    <Story>
      <Story.Section title={title}>
        {neutralAndAccents.map((accent) => (
          <Story.SubSection
            key={accent}
            withSurface
            title={accent}
            accent={accent}
          >
            <StateRow {...props} />
          </Story.SubSection>
        ))}
      </Story.Section>
    </Story>
  );
}

export const Variants: ThisStory = {
  render: () => <AccentVariants title="Variants" />,
};

export const PlaceholderVariantsStory: ThisStory = {
  name: "TextArea Placeholder Variants",
  render: () => (
    <AccentVariants title="Placeholder Variants" placeholder="Placeholder" />
  ),
};

export const ValueVariantsStory: ThisStory = {
  name: "TextArea Value Variants",
  render: () => <AccentVariants title="Value Variants" value="Value" />,
};

export const Tests: ThisStory = {
  name: "TextArea Tests",
  parameters: { chromatic: { disableSnapshot: true } },

  render: () => (
    <Story noDarkMode>
      <TextArea aria-label="Notes" />
      <TextArea invalid aria-label="Invalid notes" defaultValue="Too short" />
      <TextArea disabled aria-label="Locked notes" defaultValue="Read only" />
    </Story>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // A multiline field: a textarea taking line breaks.
    const notes = canvas.getByRole("textbox", { name: "Notes" });
    await expect(notes.tagName).toBe("TEXTAREA");
    await expect(notes).toHaveAttribute("aria-invalid", "false");
    await userEvent.type(notes, "First line{enter}Second line");
    await expect(notes).toHaveValue("First line\nSecond line");

    // An invalid one says so, and its border leaves the neutral token.
    const invalidNotes = canvas.getByRole("textbox", { name: "Invalid notes" });
    await expect(invalidNotes).toHaveAttribute("aria-invalid", "true");
    await expect(getComputedStyle(invalidNotes).borderTopColor).not.toBe(
      getComputedStyle(notes).borderTopColor,
    );

    // A disabled one cannot be edited.
    const lockedNotes = canvas.getByRole("textbox", { name: "Locked notes" });
    await expect(lockedNotes).toBeDisabled();
    await expect(lockedNotes).toHaveAttribute("aria-disabled", "true");
    await userEvent.type(lockedNotes, "more", { pointerEventsCheck: 0 });
    await expect(lockedNotes).toHaveValue("Read only");
  },
};
