import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { AccentScope } from "../containers/AccentScope";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { CheckboxButton, type CheckboxButtonProps } from "./CheckboxButton";

type ThisStory = StoryObj<typeof CheckboxButton>;

export default {
  title: "alouette/Inputs/CheckboxButton",
  component: CheckboxButton,
  parameters: {
    componentSubtitle:
      "A setting turned on or off from among other buttons, with a box to check",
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

Pass \`variant="outlined"\` on a white panel or an accented surface, where the \`tonal\` ground is the one behind it.

The \`label\` says what is on when checked, and never changes with the state.

### When to use which
| Where | Component |
| --- | --- |
| among buttons (a toolbar, a filter bar, a header), applied at once | \`CheckboxButton\` |
| a row of a settings screen, its label on the other side, applied at once | \`Switch\` |
| on an item, its own glyph telling the state (a star, a heart, an emoji) | \`ToggleButton\` |
| in a form, sent with it | \`Checkbox\` |
| several options of one question | \`CheckboxGroup\`, \`CheckboxCardGroup\` |`,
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
  variant?: CheckboxButtonProps["variant"];
}

function StatesRow({ accent, invalid, variant }: StatesRowProps): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      {([undefined, "hover", "focus", "press", "disabled"] as const).map(
        (state) => (
          <StoryGrid.Col key={state ?? "default"} title={stateTitle(state)}>
            <View className="items-start gap-xs p-xxs">
              {[false, true].map((checked) => (
                <CheckboxButton
                  key={String(checked)}
                  label="Autosave"
                  checked={checked}
                  accent={accent}
                  invalid={invalid}
                  variant={variant}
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
          <View className="items-start gap-xs">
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

      <Story.Section withSurface title="Outlined">
        <StatesRow variant="outlined" />
      </Story.Section>

      <Story.Section title="Outlined on a white panel and an accented surface">
        <Box className="surface bg-highlight">
          <StatesRow variant="outlined" />
        </Box>
        {accentsWithoutNeutral.map((accent) => (
          <Box key={accent} accent={accent} className="surface">
            <StatesRow variant="outlined" />
          </Box>
        ))}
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

      <Story.Section withSurface title="Column">
        <View className="items-start gap-xs">
          <CheckboxButton defaultChecked label="Autosave" />
          <CheckboxButton label="Show archived conversations" />
          <CheckboxButton label="Wrap" />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Stretched">
        <View className="w-[320px] gap-xs">
          <CheckboxButton label="Autosave" />
          <CheckboxButton defaultChecked label="Autosave" />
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

interface ControlledCheckboxButtonProps {
  onValueChange?: (checked: boolean) => void;
}

function ControlledCheckboxButton({
  onValueChange,
}: ControlledCheckboxButtonProps): ReactNode {
  const [checked, setChecked] = useState(false);
  return (
    <CheckboxButton
      checked={checked}
      label="Controlled"
      onValueChange={(next) => {
        setChecked(next);
        onValueChange?.(next);
      }}
    />
  );
}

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
        <ControlledCheckboxButton onValueChange={args.onValueChange} />
        <CheckboxButton
          checked={false}
          label="Held"
          onValueChange={args.onValueChange}
        />
      </Story.Section>
      <Story.Section withSurface title="Disabled and invalid">
        <CheckboxButton disabled label="Disabled" />
        <CheckboxButton
          aria-required
          invalid
          aria-describedby="checkbox-button-error"
          label="Invalid"
        />
        <Text nativeID="checkbox-button-error">Turn it on to continue.</Text>
        <CheckboxButton accent="danger" label="Danger" />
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

    const neutralGround = getComputedStyle(uncontrolled).backgroundColor;
    await userEvent.click(uncontrolled);
    await expect(uncontrolled).toHaveAttribute("aria-checked", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(true);
    await waitFor(() => expect(tick.getBoundingClientRect().width).toBe(14));
    // The accent changes with the state without remounting the button.
    await expect(uncontrolled).toHaveFocus();

    // The ground takes the accent too, past the hover.
    await userEvent.unhover(uncontrolled);
    await waitFor(() =>
      expect(getComputedStyle(uncontrolled).backgroundColor).toBe(
        "rgb(237, 246, 250)",
      ),
    );
    await expect(neutralGround).not.toBe("rgb(237, 246, 250)");

    await userEvent.keyboard(" ");
    await expect(uncontrolled).toHaveAttribute("aria-checked", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(false);

    const controlled = getCheckbox("Controlled");
    await userEvent.click(controlled);
    await expect(controlled).toHaveAttribute("aria-checked", "true");

    // Without an update of its `checked`, it reports the press and holds.
    const held = getCheckbox("Held");
    await userEvent.click(held);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(true);
    await expect(args.onValueChange).toHaveBeenCalledTimes(4);
    await expect(held).toHaveAttribute("aria-checked", "false");

    const disabled = getCheckbox("Disabled");
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabled, { pointerEventsCheck: 0 });
    await expect(disabled).toHaveAttribute("aria-checked", "false");

    const invalid = getCheckbox("Invalid");
    await expect(invalid).toHaveAttribute("aria-invalid", "true");
    await expect(invalid).toHaveAttribute("aria-required", "true");
    await expect(invalid).toHaveAccessibleDescription(
      "Turn it on to continue.",
    );
    await expect(getComputedStyle(getBox("Invalid")).borderColor).toBe(
      getComputedStyle(getBox("Danger")).borderColor,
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
