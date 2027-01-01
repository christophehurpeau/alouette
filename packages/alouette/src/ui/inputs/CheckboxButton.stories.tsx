import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { AccentScope } from "../containers/AccentScope";
import { DensityScope } from "../containers/DensityScope";
import { View } from "../primitives/View";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { CheckboxButton } from "./CheckboxButton";

type ThisStory = StoryObj<typeof CheckboxButton>;

export default {
  title: "alouette/Inputs/CheckboxButton",
  component: CheckboxButton,
  parameters: {
    componentSubtitle: "A Switch in the shape of a button, with a box to check",
    docs: {
      description: {
        component: `### Material
The box is there in both states, empty then ticked, so the button reads as something to check before it is pressed. The ground follows it: neutral unchecked, accented checked.

### Accessibility
A \`checkbox\` named by its \`label\`, toggled with Space or Enter on web.

### Usage
~~~tsx
<CheckboxButton label="Show archived" checked={shown} onValueChange={setShown} />
~~~

The \`label\` says what is on when checked, and never changes with the state. A reaction or a favorite, told by its own glyph, is a \`ToggleButton\`.`,
      },
    },
  },
} satisfies Meta<typeof CheckboxButton>;

export const CheckboxButtonPreviewStory: ThisStory = {
  name: "CheckboxButton Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { label: "Show archived" },
  render: (args) => (
    <View className="flex-row">
      <CheckboxButton {...args} />
    </View>
  ),
};

interface StatesRowProps {
  accent?: Accent;
  invalid?: boolean;
}

function StatesRow({ accent, invalid }: StatesRowProps): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      {([undefined, "hover", "focus", "press", "disabled"] as const).map(
        (state) => (
          <StoryGrid.Col key={state ?? "default"} title={stateTitle(state)}>
            <View className="gap-xs p-xxs">
              {[false, true].map((checked) => (
                <CheckboxButton
                  key={String(checked)}
                  label="Autosave"
                  checked={checked}
                  accent={accent}
                  invalid={invalid}
                  disabled={state === "disabled"}
                  forceStyle={state === "disabled" ? undefined : state}
                />
              ))}
            </View>
          </StoryGrid.Col>
        ),
      )}
    </StoryGrid.Row>
  );
}

function SizesRow(): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      {(["sm", "md", "lg"] as const).map((size) => (
        <StoryGrid.Col key={size} title={size}>
          <View className="gap-xs">
            <CheckboxButton label="Autosave" size={size} />
            <CheckboxButton defaultChecked label="Autosave" size={size} />
          </View>
        </StoryGrid.Col>
      ))}
    </StoryGrid.Row>
  );
}

export const CheckboxButtonVariantsStory: ThisStory = {
  name: "CheckboxButton Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="States">
        <StatesRow />
      </Story.Section>

      <Story.Section withSurface title="Accents">
        {accentsWithoutNeutral.map((accent) => (
          <Story.SubSection key={accent} title={accent}>
            <StatesRow accent={accent} />
          </Story.SubSection>
        ))}
      </Story.Section>

      <Story.Section withSurface title="Invalid">
        <StatesRow invalid />
      </Story.Section>

      <Story.Section withSurface title="Sizes">
        <Story.SubSection title="comfortable density">
          <SizesRow />
        </Story.SubSection>
        <Story.SubSection title="compact density">
          <DensityScope density="compact">
            <SizesRow />
          </DensityScope>
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Side by side">
        <View className="flex-row flex-wrap gap-xs">
          <CheckboxButton defaultChecked label="Autosave" />
          <CheckboxButton label="Show archived" />
          <CheckboxButton defaultChecked label="Wrap lines" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Long label">
        <View className="w-[320px] gap-xs">
          <CheckboxButton label="Notify me when someone replies to this conversation" />
          <CheckboxButton
            defaultChecked
            size="sm"
            label="Notify me when someone replies to this conversation"
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

export const CheckboxButtonTestsStory: ThisStory = {
  name: "CheckboxButton Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn() },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section withSurface title="Uncontrolled">
        <CheckboxButton
          label="Uncontrolled"
          onValueChange={args.onValueChange}
        />
      </Story.Section>
      <Story.Section withSurface title="Controlled">
        <CheckboxButton checked={false} label="Controlled" />
      </Story.Section>
      <Story.Section withSurface title="Disabled and invalid">
        <CheckboxButton disabled label="Disabled" />
        <CheckboxButton invalid label="Invalid" />
      </Story.Section>
      <Story.Section withSurface title="Inherited accent">
        <AccentScope accent="success">
          <CheckboxButton label="Inherited" />
        </AccentScope>
        <CheckboxButton accent="success" label="Own" />
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const getCheckbox = (name: string): HTMLElement =>
      canvas.getByRole("checkbox", { name });
    const getBox = (name: string): Element => {
      const box = getCheckbox(name).querySelector(".border-2");
      if (!box) throw new Error(`No box in ${name}`);
      return box;
    };

    const uncontrolled = getCheckbox("Uncontrolled");
    await expect(uncontrolled).toHaveAttribute("aria-checked", "false");
    await expect(uncontrolled.getBoundingClientRect().height).toBe(44);

    // The state is told by the tick, not by the color alone.
    const tick = getBox("Uncontrolled").querySelector("svg");
    if (!tick) throw new Error("No tick");
    await expect(tick.getBoundingClientRect().width).toBe(0);

    await userEvent.click(uncontrolled);
    await expect(uncontrolled).toHaveAttribute("aria-checked", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(true);
    await waitFor(() => expect(tick.getBoundingClientRect().width).toBe(14));
    // The accent changes with the state without remounting the button.
    await expect(uncontrolled).toHaveFocus();

    await userEvent.keyboard(" ");
    await expect(uncontrolled).toHaveAttribute("aria-checked", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(false);

    const controlled = getCheckbox("Controlled");
    await userEvent.click(controlled);
    await expect(controlled).toHaveAttribute("aria-checked", "false");

    const disabled = getCheckbox("Disabled");
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabled, { pointerEventsCheck: 0 });
    await expect(disabled).toHaveAttribute("aria-checked", "false");

    await expect(getCheckbox("Invalid")).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    // Unchecked, the ground is neutral and the box keeps the inherited accent.
    await expect(getComputedStyle(getBox("Inherited")).borderColor).toBe(
      getComputedStyle(getBox("Own")).borderColor,
    );
    await expect(getComputedStyle(getBox("Inherited")).borderColor).not.toBe(
      getComputedStyle(getBox("Uncontrolled")).borderColor,
    );
  },
};
