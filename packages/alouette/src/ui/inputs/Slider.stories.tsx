import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentRef, type ReactNode, useRef, useState } from "react";
import type { View as RNView } from "react-native";
import { DensityScope } from "../containers/DensityScope";
import { FormItem } from "../forms/FormItem";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { Slider } from "./Slider";

type ThisStory = StoryObj<typeof Slider>;

export default {
  title: "alouette/Inputs/Slider",
  component: Slider,
  parameters: {
    componentSubtitle:
      "Picks one number on a track, when the position in the range matters more than the exact value.",
  },
  argTypes: {
    accent: { control: "select", options: [undefined, ...neutralAndAccents] },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
  },
} satisfies Meta<typeof Slider>;

export const PreviewSliderStory: ThisStory = {
  name: "Slider Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Volume", defaultValue: 40 },
  render: (args) => <Slider {...args} />,
};

interface StorageFieldProps {
  label?: string;
  details?: string;
  error?: string;
  disabled?: boolean;
  onValueCommit?: (value: number) => void;
}

function StorageField({
  label = "Storage",
  details,
  error,
  disabled,
  onValueCommit,
}: StorageFieldProps): ReactNode {
  const ref = useRef<ComponentRef<typeof RNView>>(null);
  const [size, setSize] = useState(200);
  return (
    <FormItem
      label={label}
      details={details}
      error={error}
      render={({ labelId, describedBy, invalid }) => (
        <View className="flex-row items-center gap-m">
          <Slider
            ref={ref}
            aria-labelledby={labelId}
            aria-describedby={describedBy}
            invalid={invalid}
            disabled={disabled}
            min={50}
            max={500}
            step={50}
            formatValue={(value) => `${value} GB`}
            value={size}
            onValueChange={setSize}
            onValueCommit={onValueCommit}
          />
          <Text className="min-w-[64px] text-right">{`${size} GB`}</Text>
        </View>
      )}
      onLabelPress={() => ref.current?.focus()}
    />
  );
}

interface SliderColProps {
  title: string;
  children: ReactNode;
}

/** Keeps a slider, which fills its column, apart from the next one. */
function SliderCol({ title, children }: SliderColProps): ReactNode {
  return (
    <StoryGrid.Col title={title}>
      <View className="pr-xl">{children}</View>
    </StoryGrid.Col>
  );
}

export const VariantsSliderStory: ThisStory = {
  name: "Slider Variants",
  render: () => (
    <Story>
      <Story.Section title="Values">
        <StoryGrid.Row>
          <SliderCol title="Minimum">
            <Slider aria-label="Minimum" />
          </SliderCol>
          <SliderCol title="Middle">
            <Slider aria-label="Middle" defaultValue={50} />
          </SliderCol>
          <SliderCol title="Maximum">
            <Slider aria-label="Maximum" defaultValue={100} />
          </SliderCol>
        </StoryGrid.Row>
        <StoryGrid.Row>
          <SliderCol title="Few steps (1 to 5)">
            <Slider aria-label="Rating" min={1} max={5} defaultValue={4} />
          </SliderCol>
          <SliderCol title="Decimals (0 to 1)">
            <Slider
              aria-label="Opacity"
              max={1}
              step={0.05}
              defaultValue={0.25}
            />
          </SliderCol>
          <SliderCol title="Negative (-10 to 10)">
            <Slider aria-label="Balance" min={-10} max={10} defaultValue={-4} />
          </SliderCol>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="States">
        {neutralAndAccents.map((accent) =>
          [false, true].map((onAccentSurface) => (
            <Story.SubSection
              key={`${accent}-${onAccentSurface}`}
              withSurface
              title={accent + (onAccentSurface ? " (on accent surface)" : "")}
              accent={onAccentSurface ? accent : undefined}
            >
              <StoryGrid.Row>
                {(
                  [undefined, "hover", "focus", "press", "disabled"] as const
                ).map((state) => (
                  <SliderCol key={state} title={stateTitle(state)}>
                    <Slider
                      aria-label={`${accent} ${stateTitle(state)}`}
                      accent={accent}
                      defaultValue={60}
                      disabled={state === "disabled"}
                      forceStyle={state === "disabled" ? undefined : state}
                    />
                  </SliderCol>
                ))}
              </StoryGrid.Row>
            </Story.SubSection>
          )),
        )}
      </Story.Section>

      <Story.Section title="In a form item">
        <StorageField />
        <StorageField details="Shared by every repository of alouette." />
        <StorageField error="Your plan stops at 100 GB." />
        <StorageField disabled />
      </Story.Section>

      <Story.Section title="Narrow frame">
        <View className="w-[320px]">
          <StorageField label="Storage shared by every repository of the organization" />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <Slider aria-label="Compact" defaultValue={30} />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

const onValueChange = fn();
const onValueCommit = fn();

function readThumb(slider: HTMLElement): HTMLElement {
  const thumb = slider.lastElementChild?.lastElementChild;
  if (!(thumb instanceof HTMLElement)) throw new TypeError("No slider thumb");
  return thumb;
}

function readCenterX(element: HTMLElement): number {
  const { left, width } = element.getBoundingClientRect();
  return left + width / 2;
}

export const KeyboardTestsSliderStory: ThisStory = {
  name: "Slider Keyboard Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Slider
        aria-label="Volume"
        defaultValue={50}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />
      <StorageField details="Shared by every repository." />
      <StorageField label="Quota" error="Your plan stops at 100 GB." />
      <Slider disabled aria-label="Disabled" defaultValue={20} />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onValueChange.mockClear();
    onValueCommit.mockClear();
    const canvas = within(canvasElement);
    // One user, whose pressed keys and buttons last from a call to the next.
    const user = userEvent.setup();
    const volume = canvas.getByRole("slider", { name: "Volume" });
    await expect(volume).toHaveAttribute("aria-valuemin", "0");
    await expect(volume).toHaveAttribute("aria-valuemax", "100");
    await expect(volume).toHaveAttribute("aria-valuenow", "50");
    await expect(volume).not.toHaveAttribute("aria-valuetext");

    // The focus is held by the tap target, its ring drawn on the thumb.
    await user.tab();
    await expect(volume).toHaveFocus();
    await expect(getComputedStyle(volume).outlineWidth).toBe("0px");
    await expect(getComputedStyle(readThumb(volume)).outlineWidth).toBe("2px");

    await user.keyboard("{ArrowRight}");
    await expect(volume).toHaveAttribute("aria-valuenow", "51");
    await user.keyboard("{ArrowUp}");
    await expect(volume).toHaveAttribute("aria-valuenow", "52");
    await user.keyboard("{ArrowLeft}{ArrowDown}{ArrowDown}");
    await expect(volume).toHaveAttribute("aria-valuenow", "49");
    await user.keyboard("{PageUp}");
    await expect(volume).toHaveAttribute("aria-valuenow", "59");
    await user.keyboard("{PageDown}{PageDown}");
    await expect(volume).toHaveAttribute("aria-valuenow", "39");
    await user.keyboard("{End}");
    await expect(volume).toHaveAttribute("aria-valuenow", "100");

    // At the end of the track, a key changes and commits nothing.
    onValueChange.mockClear();
    onValueCommit.mockClear();
    await user.keyboard("{ArrowRight}");
    await expect(onValueChange).not.toHaveBeenCalled();
    await expect(onValueCommit).not.toHaveBeenCalled();

    await user.keyboard("{Home}");
    await expect(volume).toHaveAttribute("aria-valuenow", "0");
    onValueChange.mockClear();
    onValueCommit.mockClear();

    // A key held down reports each value, and commits the last one once.
    await user.keyboard("{ArrowRight>3}");
    await expect(onValueChange.mock.calls).toEqual([[1], [2], [3]]);
    await expect(onValueCommit).not.toHaveBeenCalled();
    await user.keyboard("{/ArrowRight}");
    await expect(onValueCommit.mock.calls).toEqual([[3]]);

    // The label, the details and the error of a FormItem reach the slider, and
    // pressing the label focuses it.
    const storage = canvas.getByRole("slider", { name: "Storage" });
    await expect(storage).toHaveAttribute("aria-valuetext", "200 GB");
    await expect(storage).toHaveAccessibleDescription(
      "Shared by every repository.",
    );
    await user.click(canvas.getByText("Storage"));
    await expect(storage).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    await expect(storage).toHaveAttribute("aria-valuetext", "250 GB");

    const quota = canvas.getByRole("slider", { name: "Quota" });
    await expect(quota).toHaveAttribute("aria-invalid", "true");
    await expect(quota).toHaveAccessibleDescription(
      "Your plan stops at 100 GB.",
    );

    // Out of the Tab order, and deaf to the keys.
    const disabled = canvas.getByRole("slider", { name: "Disabled" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await expect(disabled).toHaveAttribute("tabindex", "-1");
    await fireEvent.keyDown(disabled, { key: "ArrowRight" });
    await expect(disabled).toHaveAttribute("aria-valuenow", "20");
  },
};

export const PointerTestsSliderStory: ThisStory = {
  name: "Slider Pointer Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Slider
        aria-label="Volume"
        defaultValue={50}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />
      <Slider aria-label="Fixed" value={50} />
      <Slider disabled aria-label="Disabled" defaultValue={20} />
      <DensityScope density="compact">
        <Slider aria-label="Compact" />
      </DensityScope>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onValueChange.mockClear();
    onValueCommit.mockClear();
    const canvas = within(canvasElement);
    // One user, whose pressed keys and buttons last from a call to the next.
    const user = userEvent.setup();
    const volume = canvas.getByRole("slider", { name: "Volume" });
    const thumb = readThumb(volume);
    const { left, width, height } = volume.getBoundingClientRect();
    // The tap target is the control height, around a thinner track.
    await expect(height).toBe(44);
    await expect(
      canvas.getByRole("slider", { name: "Compact" }).getBoundingClientRect()
        .height,
    ).toBe(36);
    await expect(readCenterX(thumb)).toBeCloseTo(left + width / 2, 0);
    // A horizontal swipe is the drag's, a vertical one still scrolls the page.
    await expect(getComputedStyle(volume).touchAction).toBe("pan-y");

    // The center of the thumb travels on the track minus half a thumb (12px)
    // at each end.
    const xOf = (value: number): number =>
      left + 12 + ((width - 24) * value) / 100;
    const press = (target: HTMLElement, clientX: number): Promise<unknown> =>
      user.pointer({
        keys: "[MouseLeft>]",
        target,
        coords: { clientX, clientY: 0 },
      });
    const move = (clientX: number): Promise<unknown> =>
      user.pointer({
        target: volume,
        coords: { clientX, clientY: 0 },
      });
    const release = (): Promise<unknown> =>
      user.pointer({ keys: "[/MouseLeft]", target: volume });

    // A press on the track jumps there, and a drag goes on from it.
    await press(volume, xOf(20));
    await expect(volume).toHaveAttribute("aria-valuenow", "20");
    await expect(readCenterX(thumb)).toBeCloseTo(xOf(20), 0);
    await move(xOf(80));
    await expect(volume).toHaveAttribute("aria-valuenow", "80");
    await expect(onValueCommit).not.toHaveBeenCalled();
    await release();
    await expect(onValueChange.mock.calls).toEqual([[20], [80]]);
    await expect(onValueCommit.mock.calls).toEqual([[80]]);
    await expect(volume).toHaveFocus();
    // Released, the slider no longer follows the pointer.
    await move(xOf(30));
    await expect(volume).toHaveAttribute("aria-valuenow", "80");

    // Grabbed off its center, the thumb does not jump under the pointer.
    onValueChange.mockClear();
    onValueCommit.mockClear();
    await press(volume, xOf(80) + 10);
    await release();
    await expect(onValueChange).not.toHaveBeenCalled();
    await expect(onValueCommit).not.toHaveBeenCalled();
    await press(volume, xOf(80) + 10);
    await move(xOf(60) + 10);
    await expect(volume).toHaveAttribute("aria-valuenow", "60");

    // Past the end of the track, the thumb stops at it.
    await move(xOf(100) + 200);
    await expect(volume).toHaveAttribute("aria-valuenow", "100");

    // The browser taking the pointer over (a scroll) gives the value back.
    await fireEvent.pointerCancel(volume, { pointerId: 1 });
    await expect(volume).toHaveAttribute("aria-valuenow", "80");
    await expect(onValueCommit).not.toHaveBeenCalled();
    await release();

    // A controlled value that does not follow leaves the thumb in place.
    const fixed = canvas.getByRole("slider", { name: "Fixed" });
    await press(fixed, xOf(10));
    await expect(fixed).toHaveAttribute("aria-valuenow", "50");
    await user.pointer({ keys: "[/MouseLeft]", target: fixed });

    const disabled = canvas.getByRole("slider", { name: "Disabled" });
    await press(disabled, xOf(70));
    await expect(disabled).toHaveAttribute("aria-valuenow", "20");
    await user.pointer({ keys: "[/MouseLeft]", target: disabled });
  },
};
