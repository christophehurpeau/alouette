import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useId } from "react";
import { DensityScope } from "../containers/DensityScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { Switch } from "./Switch";

type ThisStory = StoryObj<typeof Switch>;

export default {
  title: "alouette/Inputs/Switch",
  component: Switch,
  parameters: {
    componentSubtitle:
      "Toggle switch with platform-native rendering on iOS/Android.",
  },
  argTypes: {
    disabled: { control: "boolean" },
    checked: { control: "boolean" },
  },
} satisfies Meta<typeof Switch>;

export const PreviewSwitchStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => <Switch {...args} />,
};

export const Variants: ThisStory = {
  render: () => (
    <Story>
      <Story.Section title="Variants">
        {neutralAndAccents.map((accent) =>
          [false, true].map((onAccentSurface) => (
            <Story.SubSection
              key={accent}
              withSurface
              title={accent + (onAccentSurface ? " (on accent surface)" : "")}
              accent={onAccentSurface ? accent : undefined}
            >
              <StoryGrid.Row flexWrap>
                {(
                  [
                    undefined,
                    "hover",
                    "focus",
                    "press",
                    "disabled",
                    "checked",
                    "disabled:checked",
                  ] as const
                ).map((state) => (
                  <StoryGrid.Col key={state} title={stateTitle(state)}>
                    <Switch
                      accent={accent}
                      disabled={
                        state === "disabled" || state === "disabled:checked"
                      }
                      {...(process.env.EXPO_OS === "web"
                        ? ({
                            forceStyle:
                              state === "disabled" ||
                              state === "disabled:checked"
                                ? undefined
                                : state,
                          } as any)
                        : {})}
                      {...(state === "checked" || state === "disabled:checked"
                        ? { checked: true }
                        : {})}
                    />
                  </StoryGrid.Col>
                ))}
              </StoryGrid.Row>
            </Story.SubSection>
          )),
        )}
      </Story.Section>
      <Story.Section title="Invalid">
        <Story.SubSection withSurface title="Unchecked and checked">
          <StoryGrid.Row flexWrap>
            <StoryGrid.Col title="unchecked">
              <Switch invalid />
            </StoryGrid.Col>
            <StoryGrid.Col title="checked">
              <Switch invalid checked />
            </StoryGrid.Col>
          </StoryGrid.Row>
        </Story.SubSection>
      </Story.Section>
    </Story>
  ),
};

function LabelledSwitch(): ReactNode {
  const labelId = useId();
  return (
    <View className="flex-row items-center gap-xs">
      <Text nativeID={labelId}>Notifications</Text>
      <Switch aria-labelledby={labelId} />
    </View>
  );
}

export const Tests: StoryObj<typeof Switch> = {
  name: "Switch Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render() {
    return (
      <Story noDarkMode>
        <Story.Section title="Uncontrolled">
          <Switch aria-label="Uncontrolled" />
        </Story.Section>
        <Story.Section title="State">
          <Switch checked={false} aria-label="Unchecked" />
          <Switch checked aria-label="Checked" />
        </Story.Section>
        <Story.Section title="Labelled">
          <LabelledSwitch />
        </Story.Section>
        <Story.Section title="Disabled">
          <Switch disabled aria-label="Disabled" />
        </Story.Section>
        <Story.Section title="Compact density">
          <DensityScope density="compact">
            <Switch aria-label="Compact" />
          </DensityScope>
        </Story.Section>
      </Story>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const uncontrolledSwitch = canvas.getByRole("switch", {
      name: "Uncontrolled",
    });
    // react-native-web maps no element to the switch role: https://github.com/necolas/react-native-web/blob/master/packages/react-native-web/src/modules/AccessibilityUtil/propsToAccessibilityComponent.js
    await expect(uncontrolledSwitch.tagName).toBe("DIV");
    await expect(uncontrolledSwitch).toHaveAttribute("aria-checked", "false");
    // The tap target is the control height, the track inside it.
    await expect(uncontrolledSwitch.getBoundingClientRect().height).toBe(44);

    const track = uncontrolledSwitch.firstElementChild;
    if (!(track instanceof HTMLElement)) throw new TypeError("No switch track");
    const thumb = track.firstElementChild;
    if (!(thumb instanceof HTMLElement)) throw new TypeError("No switch thumb");
    const restThumbLeft = thumb.getBoundingClientRect().left;

    uncontrolledSwitch.click();

    await waitFor(() =>
      expect(uncontrolledSwitch).toHaveAttribute("aria-checked", "true"),
    );
    // The thumb travels to the end of the track.
    await waitFor(() =>
      expect(thumb.getBoundingClientRect().left - restThumbLeft).toBe(22),
    );

    const uncheckedSwitch = canvas.getByRole("switch", { name: "Unchecked" });
    await expect(uncheckedSwitch).toHaveAttribute("aria-checked", "false");
    uncheckedSwitch.click();
    await expect(uncheckedSwitch).toHaveAttribute("aria-checked", "false");

    const checkedSwitch = canvas.getByRole("switch", { name: "Checked" });
    await expect(checkedSwitch).toHaveAttribute("aria-checked", "true");
    checkedSwitch.click();
    await expect(checkedSwitch).toHaveAttribute("aria-checked", "true");

    // A visible label names the switch through aria-labelledby.
    await expect(
      canvas.getByRole("switch", { name: "Notifications" }),
    ).toBeInTheDocument();

    const disabledSwitch = canvas.getByRole("switch", { name: "Disabled" });
    await expect(disabledSwitch).toHaveAttribute("aria-disabled", "true");
    disabledSwitch.click();
    await expect(disabledSwitch).toHaveAttribute("aria-checked", "false");

    // A compact scope shrinks the tap target to the track.
    await expect(
      canvas.getByRole("switch", { name: "Compact" }).getBoundingClientRect()
        .height,
    ).toBe(36);

    // Keyboard focus (focus-visible) rings the track, not the oversized
    // pressable that holds the focus. A programmatic focus() counts as
    // keyboard input for `:focus-visible`.
    uncontrolledSwitch.focus();
    await expect(uncontrolledSwitch).toHaveFocus();
    await expect(getComputedStyle(uncontrolledSwitch).outlineWidth).toBe("0px");
    await expect(getComputedStyle(track).outlineWidth).toBe("2px");
    await expect(getComputedStyle(track).outlineOffset).toBe("2px");

    // Space toggles the focused switch, as Enter does.
    await userEvent.keyboard(" ");
    await waitFor(() =>
      expect(uncontrolledSwitch).toHaveAttribute("aria-checked", "false"),
    );
  },
};
