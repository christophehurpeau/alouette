import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleHalfRegularIcon } from "alouette-icons/phosphor-icons/CircleHalf";
import { ProhibitRegularIcon } from "alouette-icons/phosphor-icons/Prohibit";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { DensityScope } from "../containers/DensityScope";
import { Form } from "../forms/Form";
import { FormField } from "../forms/FormField";
import { FormItem } from "../forms/FormItem";
import { FormSubmitButton } from "../forms/FormSubmitButton";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { ColorSwatch } from "./ColorSwatch";
import { ColorSwatchPicker } from "./ColorSwatchPicker";
import { CustomColorSwatch } from "./CustomColorSwatch";

type ThisStory = StoryObj<typeof ColorSwatchPicker>;

export default {
  title: "alouette/Inputs/ColorSwatchPicker",
  component: ColorSwatchPicker,
  parameters: {
    componentSubtitle:
      "Single choice of a color among a fixed set of swatches: the color of a label, a calendar or a project, or the accent of the app.",
    docs: {
      description: {
        component: `Each \`ColorSwatch\` takes an \`accent\` of the theme, which follows the color mode and a custom palette, or a \`color\` the app owns, in hex and the same in both modes.

A \`preview\` fills the disc with an element instead, for a translucent color, an outline or a class of the app's theme, and an \`icon\` stands for "no color".

\`label\` is required: it is the accessible name of the swatch, which a hue alone does not give. \`withLabel\` shows it, for a choice the disc does not tell.

A \`CustomColorSwatch\`, the last child, lets the user pick any other color on web, with the browser's color picker.

### Usage
~~~tsx
<ColorSwatchPicker aria-label="Label color" value={color} onValueChange={setColor}>
  <ColorSwatch value="info" accent="info" label="Blue" />
  <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
  <CustomColorSwatch label="Other color" />
</ColorSwatchPicker>
~~~`,
      },
    },
  },
  argTypes: {
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
} satisfies Meta<typeof ColorSwatchPicker>;

function AccentSwatches(): ReactNode {
  return (
    <>
      <ColorSwatch value="brand" accent="brand" label="Brand" />
      <ColorSwatch value="success" accent="success" label="Green" />
      <ColorSwatch value="warning" accent="warning" label="Yellow" />
      <ColorSwatch value="danger" accent="danger" label="Red" />
      <ColorSwatch value="info" accent="info" label="Blue" />
      <ColorSwatch value="neutral" accent="neutral" label="Neutral" />
    </>
  );
}

function ColorSwatches(): ReactNode {
  return (
    <>
      <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
      <ColorSwatch value="pink" color="#f472b6" label="Pink" />
      <ColorSwatch value="pale-yellow" color="#fef9c3" label="Pale yellow" />
      <ColorSwatch value="white" color="#ffffff" label="White" />
      <ColorSwatch value="black" color="#000000" label="Black" />
    </>
  );
}

function ManySwatches(): ReactNode {
  return (
    <>
      <ColorSwatch value="red" color="#ef4444" label="Red" />
      <ColorSwatch value="orange" color="#f97316" label="Orange" />
      <ColorSwatch value="amber" color="#f59e0b" label="Amber" />
      <ColorSwatch value="yellow" color="#eab308" label="Yellow" />
      <ColorSwatch value="lime" color="#84cc16" label="Lime" />
      <ColorSwatch value="green" color="#22c55e" label="Green" />
      <ColorSwatch value="emerald" color="#10b981" label="Emerald" />
      <ColorSwatch value="teal" color="#14b8a6" label="Teal" />
      <ColorSwatch value="cyan" color="#06b6d4" label="Cyan" />
      <ColorSwatch value="sky" color="#0ea5e9" label="Sky" />
      <ColorSwatch value="blue" color="#3b82f6" label="Blue" />
      <ColorSwatch value="indigo" color="#6366f1" label="Indigo" />
      <ColorSwatch value="violet" color="#8b5cf6" label="Violet" />
      <ColorSwatch value="purple" color="#a855f7" label="Purple" />
      <ColorSwatch value="fuchsia" color="#d946ef" label="Fuchsia" />
      <ColorSwatch value="pink" color="#ec4899" label="Pink" />
      <ColorSwatch value="rose" color="#f43f5e" label="Rose" />
      <ColorSwatch value="slate" color="#64748b" label="Slate" />
    </>
  );
}

function LabeledSwatches(): ReactNode {
  return (
    <>
      <ColorSwatch
        withLabel
        value="auto"
        icon={<CircleHalfRegularIcon />}
        label="Automatic"
      />
      <ColorSwatch
        withLabel
        value="page"
        preview={<View className="flex-1 bg-screen" />}
        label="Same as the page"
      />
    </>
  );
}

function PreviewSwatches(): ReactNode {
  return (
    <>
      <ColorSwatch
        value="translucent"
        preview={<View className="flex-1 bg-[#7c3aed40]" />}
        label="Translucent violet"
      />
      <ColorSwatch
        value="outline"
        preview={
          <View className="flex-1 rounded-full border-4 border-[#7c3aed]" />
        }
        label="Violet outline"
      />
      <ColorSwatch
        value="lowered"
        preview={<View className="flex-1 bg-lowered" />}
        label="Lowered ground"
      />
      <ColorSwatch
        value="two-tone-dark"
        preview={
          <View className="flex-1 flex-row">
            <View className="flex-1 bg-[#4c1d95]" />
            <View className="flex-1 bg-[#7c3aed]" />
          </View>
        }
        ink="light"
        label="Two dark violets"
      />
      <ColorSwatch
        value="two-tone-pale"
        preview={
          <View className="flex-1 flex-row">
            <View className="flex-1 bg-[#ddd6fe]" />
            <View className="flex-1 bg-[#fef9c3]" />
          </View>
        }
        ink="dark"
        label="Two pale colors"
      />
    </>
  );
}

export const PreviewColorSwatchPickerStory: ThisStory = {
  name: "ColorSwatchPicker Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <ColorSwatchPicker aria-label="Label color" defaultValue="info" {...args}>
      <AccentSwatches />
    </ColorSwatchPicker>
  ),
};

/** One picker per swatch, so that each one shows its own check. */
function SelectedColor({
  color,
  label,
}: {
  color: string;
  label: string;
}): ReactNode {
  return (
    <ColorSwatchPicker aria-label={label} defaultValue={color}>
      <ColorSwatch value={color} color={color} label={label} />
    </ColorSwatchPicker>
  );
}

export const VariantsColorSwatchPickerStory: ThisStory = {
  name: "ColorSwatchPicker Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Accents of the theme">
        <Story.SubSection title="Selected">
          <ColorSwatchPicker aria-label="Accent" defaultValue="info">
            <AccentSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Neutral selected">
          <ColorSwatchPicker aria-label="Accent" defaultValue="neutral">
            <AccentSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="No selection">
          <ColorSwatchPicker aria-label="Accent">
            <AccentSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
      </Story.Section>
      <Story.Section withSurface title="Colors of the app">
        <Story.SubSection title="No selection">
          <ColorSwatchPicker aria-label="Color">
            <ColorSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Each one selected">
          <View className="flex-row flex-wrap">
            <SelectedColor color="#7c3aed" label="Violet" />
            <SelectedColor color="#f472b6" label="Pink" />
            <SelectedColor color="#fef9c3" label="Pale yellow" />
            <SelectedColor color="#ffffff" label="White" />
            <SelectedColor color="#000000" label="Black" />
          </View>
        </Story.SubSection>
      </Story.Section>
      <Story.Section withSurface title="Labels shown">
        <Story.SubSection title="Icon selected, above colors">
          <ColorSwatchPicker aria-label="Background" defaultValue="auto">
            <LabeledSwatches />
            <ColorSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Preview selected">
          <ColorSwatchPicker aria-label="Background" defaultValue="page">
            <LabeledSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Accent and color">
          <ColorSwatchPicker aria-label="Color" defaultValue="info">
            <ColorSwatch withLabel value="info" accent="info" label="Blue" />
            <ColorSwatch
              withLabel
              value="violet"
              color="#7c3aed"
              label="Violet"
            />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Long label, in a 320px frame">
          <View className="w-[320px]">
            <ColorSwatchPicker aria-label="Background" defaultValue="auto">
              <ColorSwatch
                withLabel
                value="auto"
                icon={<CircleHalfRegularIcon />}
                label="Automatic, from the color of the project the page belongs to"
              />
              <ManySwatches />
              <CustomColorSwatch label="Other color" />
            </ColorSwatchPicker>
          </View>
        </Story.SubSection>
      </Story.Section>
      <Story.Section withSurface title="Icon alone">
        <Story.SubSection title="Not selected">
          <ColorSwatchPicker aria-label="Color" defaultValue="violet">
            <ColorSwatch
              value="none"
              icon={<ProhibitRegularIcon />}
              label="No color"
            />
            <ColorSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Selected">
          <ColorSwatchPicker aria-label="Color" defaultValue="none">
            <ColorSwatch
              value="none"
              icon={<ProhibitRegularIcon />}
              label="No color"
            />
            <ColorSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
      </Story.Section>
      <Story.Section withSurface title="Previews">
        <Story.SubSection title="No selection">
          <ColorSwatchPicker aria-label="Color">
            <PreviewSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Each one selected">
          <ColorSwatchPicker aria-label="Color" defaultValue="translucent">
            <PreviewSwatches />
          </ColorSwatchPicker>
          <ColorSwatchPicker aria-label="Color" defaultValue="outline">
            <PreviewSwatches />
          </ColorSwatchPicker>
          <ColorSwatchPicker aria-label="Color" defaultValue="lowered">
            <PreviewSwatches />
          </ColorSwatchPicker>
          <ColorSwatchPicker aria-label="Color" defaultValue="two-tone-dark">
            <PreviewSwatches />
          </ColorSwatchPicker>
          <ColorSwatchPicker aria-label="Color" defaultValue="two-tone-pale">
            <PreviewSwatches />
          </ColorSwatchPicker>
        </Story.SubSection>
      </Story.Section>
      <Story.Section withSurface title="Any other color">
        <Story.SubSection title="A color of the set selected">
          <ColorSwatchPicker aria-label="Color" defaultValue="violet">
            <ColorSwatches />
            <CustomColorSwatch label="Other color" />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Another color selected">
          <ColorSwatchPicker aria-label="Color" defaultValue="#0f766e">
            <ColorSwatches />
            <CustomColorSwatch label="Other color" />
          </ColorSwatchPicker>
          <ColorSwatchPicker aria-label="Color" defaultValue="#fde68a">
            <ColorSwatches />
            <CustomColorSwatch label="Other color" />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="Label shown">
          <ColorSwatchPicker aria-label="Color" defaultValue="violet">
            <ColorSwatches />
            <CustomColorSwatch withLabel label="Other color" />
          </ColorSwatchPicker>
        </Story.SubSection>
      </Story.Section>
      <Story.Section withSurface title="Disabled">
        <Story.SubSection title="Group">
          <ColorSwatchPicker disabled aria-label="Accent" defaultValue="info">
            <AccentSwatches />
          </ColorSwatchPicker>
          <ColorSwatchPicker disabled aria-label="Color" defaultValue="white">
            <ColorSwatches />
          </ColorSwatchPicker>
          <ColorSwatchPicker disabled aria-label="Color" defaultValue="auto">
            <LabeledSwatches />
            <PreviewSwatches />
            <CustomColorSwatch label="Other color" />
          </ColorSwatchPicker>
          <ColorSwatchPicker disabled aria-label="Color" defaultValue="#0f766e">
            <ColorSwatches />
            <CustomColorSwatch label="Other color" />
          </ColorSwatchPicker>
        </Story.SubSection>
        <Story.SubSection title="One swatch">
          <ColorSwatchPicker aria-label="Color" defaultValue="violet">
            <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
            <ColorSwatch disabled value="info" accent="info" label="Blue" />
            <ColorSwatch value="pink" color="#f472b6" label="Pink" />
            <CustomColorSwatch disabled label="Other color" />
          </ColorSwatchPicker>
        </Story.SubSection>
      </Story.Section>
      <Story.Section withSurface title="Many swatches">
        <Story.SubSection title="In a 320px frame">
          <View className="w-[320px]">
            <ColorSwatchPicker aria-label="Color" defaultValue="cyan">
              <ManySwatches />
            </ColorSwatchPicker>
          </View>
        </Story.SubSection>
      </Story.Section>
      <Story.Section withSurface title="In a form">
        <FormItem
          required
          label="Label color"
          details="Shown beside each issue carrying the label."
          render={({ labelId, describedBy, invalid, required }) => (
            <ColorSwatchPicker
              defaultValue="success"
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              aria-required={required}
              invalid={invalid}
            >
              <AccentSwatches />
            </ColorSwatchPicker>
          )}
        />
        <FormItem
          isRequiredError
          required
          label="Label color"
          error="Pick a color."
          render={({ labelId, describedBy, invalid, required }) => (
            <ColorSwatchPicker
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              aria-required={required}
              invalid={invalid}
            >
              <ColorSwatches />
            </ColorSwatchPicker>
          )}
        />
      </Story.Section>
      <Story.Section withSurface title="Rejected submission">
        <View className="items-start gap-l">
          <FormItem
            isRequiredError
            required
            label="Label color"
            error="Pick a color."
            render={({ labelId, describedBy, invalid, required }) => (
              <ColorSwatchPicker
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
              >
                <ColorSwatches />
              </ColorSwatchPicker>
            )}
          />
          <FormSubmitButton
            expectedDurationMs={1000}
            label="Create the label"
            errorToMessage={() => "Please fix the errors above."}
            submission={{ state: undefined, error: new Error("Invalid") }}
            onPress={fn()}
          />
        </View>
      </Story.Section>
      <Story.Section withSurface title="Compact density">
        <DensityScope density="compact">
          <ColorSwatchPicker aria-label="Accent" defaultValue="info">
            <AccentSwatches />
          </ColorSwatchPicker>
          <ColorSwatchPicker disabled aria-label="Accent" defaultValue="info">
            <AccentSwatches />
          </ColorSwatchPicker>
          <ColorSwatchPicker aria-label="Background" defaultValue="auto">
            <LabeledSwatches />
            <ColorSwatches />
            <CustomColorSwatch label="Other color" />
          </ColorSwatchPicker>
          <View className="w-[320px]">
            <ColorSwatchPicker aria-label="Color" defaultValue="cyan">
              <ManySwatches />
            </ColorSwatchPicker>
          </View>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

function getCheckWidth(swatch: HTMLElement): number {
  const glyph = swatch.querySelector("svg");
  if (!glyph) throw new Error("No check glyph in the swatch");
  return glyph.getBoundingClientRect().width;
}

/** The one element of the swatch that takes the keyboard focus ring. */
function getFrame(swatch: HTMLElement): HTMLElement {
  const frame = swatch.querySelector<HTMLElement>(":scope > div");
  if (!frame) throw new Error("No frame in the swatch");
  return frame;
}

/** The disc, in the frame: what grows with the selection. */
function getDiscWidth(swatch: HTMLElement): number {
  const disc = getFrame(swatch).querySelector<HTMLElement>(":scope > div");
  if (!disc) throw new Error("No disc in the swatch");
  return disc.getBoundingClientRect().width;
}

/** The rings of a swatch: its outlines, and any border as wide as one. */
function countRings(swatch: HTMLElement): number {
  return [swatch, ...swatch.querySelectorAll<HTMLElement>("div")].filter(
    (element) => {
      const { outlineStyle, outlineWidth, borderTopWidth } =
        getComputedStyle(element);
      return (
        (outlineStyle !== "none" && outlineWidth === "2px") ||
        borderTopWidth === "2px"
      );
    },
  ).length;
}

const onValueChange = fn();
const onSubmit = fn();

export const TestsColorSwatchPickerStory: ThisStory = {
  name: "ColorSwatchPicker Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Selection">
        <ColorSwatchPicker
          aria-label="Color"
          defaultValue="info"
          onValueChange={onValueChange}
        >
          <ColorSwatch value="info" accent="info" label="Blue" />
          <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
          <ColorSwatch disabled value="pink" color="#f472b6" label="Pink" />
          <ColorSwatch value="white" color="#ffffff" label="White" />
        </ColorSwatchPicker>
      </Story.Section>
      <Story.Section title="Compact">
        <DensityScope density="compact">
          <ColorSwatchPicker disabled aria-label="Compact" defaultValue="info">
            <ColorSwatch value="info" accent="info" label="Blue" />
            <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
          </ColorSwatchPicker>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onValueChange.mockClear();
    const canvas = within(canvasElement);
    const group = within(canvas.getByRole("radiogroup", { name: "Color" }));
    const blue = group.getByRole("radio", { name: "Blue" });
    const violet = group.getByRole("radio", { name: "Violet" });
    const pink = group.getByRole("radio", { name: "Pink" });
    const white = group.getByRole("radio", { name: "White" });

    // The check is on the selected swatch only.
    await expect(blue).toBeChecked();
    await expect(getCheckWidth(blue)).toBe(14);
    await expect(getDiscWidth(blue)).toBe(32);
    await expect(countRings(blue)).toBe(0);
    for (const swatch of [violet, pink, white]) {
      await expect(swatch).not.toBeChecked();
      await expect(getCheckWidth(swatch)).toBe(0);
      await expect(getDiscWidth(swatch)).toBe(28);
    }

    await userEvent.click(violet);
    await waitFor(() => expect(violet).toBeChecked());
    await expect(blue).not.toBeChecked();
    await waitFor(() => expect(getCheckWidth(violet)).toBe(14));
    await waitFor(() => expect(getCheckWidth(blue)).toBe(0));
    await waitFor(() => expect(getDiscWidth(violet)).toBe(32));
    await waitFor(() => expect(getDiscWidth(blue)).toBe(28));
    await expect(onValueChange).toHaveBeenCalledExactlyOnceWith("violet");

    // `userEvent` refuses the disabled swatch's cursor: press it directly.
    pink.click();
    await expect(pink).toHaveAttribute("aria-disabled", "true");
    await expect(pink).not.toBeChecked();
    await expect(onValueChange).toHaveBeenCalledTimes(1);

    // Every target is the control height, square, and its frame leaves the
    // focus ring (2px offset + 2px width) room inside it.
    for (const swatch of [blue, violet, pink, white]) {
      const target = swatch.getBoundingClientRect();
      const frame = getFrame(swatch).getBoundingClientRect();
      await expect(target.width).toBe(44);
      await expect(target.height).toBe(44);
      await expect(frame.width).toBe(36);
      await expect(frame.height).toBe(36);
      await expect(frame.left - target.left).toBe(4);
    }
    const compactGroup = canvas.getByRole("radiogroup", { name: "Compact" });
    for (const swatch of within(compactGroup).getAllByRole("radio")) {
      await expect(swatch).toHaveAttribute("aria-disabled", "true");
      await expect(swatch.getBoundingClientRect().width).toBe(36);
      await expect(swatch.getBoundingClientRect().height).toBe(36);
    }
  },
};

export const KeyboardTestsColorSwatchPickerStory: ThisStory = {
  name: "ColorSwatchPicker Keyboard Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="One Tab stop">
        <View className="items-start gap-xs">
          <Button text="Before" />
          <ColorSwatchPicker aria-label="Color" defaultValue="violet">
            <ColorSwatch value="info" accent="info" label="Blue" />
            <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
            <ColorSwatch disabled value="pink" color="#f472b6" label="Pink" />
            <ColorSwatch value="white" color="#ffffff" label="White" />
          </ColorSwatchPicker>
          <Button text="After" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const blue = canvas.getByRole("radio", { name: "Blue" });
    const violet = canvas.getByRole("radio", { name: "Violet" });
    const white = canvas.getByRole("radio", { name: "White" });

    canvas.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    await expect(violet).toHaveFocus();

    // The ring is on the frame, not on the target around it.
    await expect(getComputedStyle(violet).outlineWidth).toBe("0px");
    await expect(getComputedStyle(getFrame(violet)).outlineWidth).toBe("2px");

    // The arrows select what they land on, past the disabled swatch, wrapping.
    await userEvent.keyboard("{ArrowRight}");
    await expect(white).toHaveFocus();
    await waitFor(() => expect(white).toBeChecked());
    await expect(violet).not.toBeChecked();
    await userEvent.keyboard("{ArrowRight}");
    await expect(blue).toHaveFocus();
    await waitFor(() => expect(blue).toBeChecked());
    await userEvent.keyboard("{ArrowLeft}");
    await expect(white).toHaveFocus();
    await waitFor(() => expect(white).toBeChecked());

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(white).toHaveFocus();
  },
};

/** Ends with a swatch focused from the keyboard, its ring clear of its neighbors. */
export const FocusColorSwatchPickerStory: ThisStory = {
  name: "ColorSwatchPicker Focus",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Focused">
        <View className="w-[320px]">
          <ColorSwatchPicker aria-label="Color" defaultValue="cyan">
            <ManySwatches />
          </ColorSwatchPicker>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cyan = canvas.getByRole("radio", { name: "Cyan" });

    await userEvent.tab();
    await expect(cyan).toHaveFocus();
    // Selected and focused, it shows the ring of the focus only.
    await expect(cyan).toBeChecked();
    await expect(countRings(cyan)).toBe(1);

    // 7 swatches of 44px a line in 320px: the lines follow without a gap of
    // their own, since each target already holds the space around its disc.
    const red = canvas.getByRole("radio", { name: "Red" });
    const teal = canvas.getByRole("radio", { name: "Teal" });
    await expect(teal.getBoundingClientRect().left).toBe(
      red.getBoundingClientRect().left,
    );
    await expect(teal.getBoundingClientRect().top).toBe(
      red.getBoundingClientRect().bottom,
    );
  },
};

/** Ends with a labeled swatch focused from the keyboard: the ring is its row's. */
export const LabelFocusColorSwatchPickerStory: ThisStory = {
  name: "ColorSwatchPicker Label Focus",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Focused">
        <ColorSwatchPicker aria-label="Background" defaultValue="page">
          <LabeledSwatches />
          <ColorSwatches />
        </ColorSwatchPicker>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = canvas.getByRole("radio", { name: "Same as the page" });
    const violet = canvas.getByRole("radio", { name: "Violet" });

    await userEvent.tab();
    await expect(page).toHaveFocus();
    await expect(getComputedStyle(page).outlineWidth).toBe("2px");
    // Selected and focused, it shows the ring of the focus only.
    await expect(page).toBeChecked();
    await expect(countRings(page)).toBe(1);

    // On a line of its own, as tall as a disc, its disc in the first column.
    const pageBox = page.getBoundingClientRect();
    await expect(pageBox.height).toBe(44);
    await expect(violet.getBoundingClientRect().top).toBe(pageBox.bottom);
    await expect(violet.getBoundingClientRect().left).toBe(pageBox.left);
  },
};

interface LabelValues {
  color: string;
}

export const FormTestsColorSwatchPickerStory: ThisStory = {
  name: "ColorSwatchPicker Form Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Required">
        <Form<LabelValues>
          defaultValues={{ color: "" }}
          render={({ control, submit, submission }) => (
            <View className="items-start gap-l">
              <FormField
                required="Pick a color."
                control={control}
                name="color"
                label="Label color"
                render={({
                  field,
                  labelId,
                  describedBy,
                  invalid,
                  required,
                }) => (
                  <ColorSwatchPicker
                    value={field.value}
                    aria-labelledby={labelId}
                    aria-describedby={describedBy}
                    aria-required={required}
                    invalid={invalid}
                    onValueChange={field.onChange}
                  >
                    <ColorSwatches />
                  </ColorSwatchPicker>
                )}
              />
              <FormSubmitButton
                expectedDurationMs={1000}
                label="Create the label"
                errorToMessage={() => "Please fix the errors above."}
                submission={submission}
                onPress={submit}
              />
            </View>
          )}
          onSubmit={onSubmit}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onSubmit.mockClear();
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup", { name: "Label color" });
    await expect(group).toHaveAttribute("aria-required", "true");
    await expect(group).toHaveAttribute("aria-invalid", "false");

    await userEvent.click(
      canvas.getByRole("button", { name: "Create the label" }),
    );
    const message = await canvas.findByText("Pick a color.");
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAttribute("aria-describedby", message.id);
    await expect(onSubmit).not.toHaveBeenCalled();

    const violet = within(group).getByRole("radio", { name: "Violet" });
    await userEvent.click(violet);
    await waitFor(() => expect(group).toHaveAttribute("aria-invalid", "false"));
    await expect(violet).toBeChecked();
    await expect(violet).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole("button", { name: "Create the label" }),
    );
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    await expect(onSubmit.mock.calls[0]?.[0]).toEqual({ color: "violet" });
  },
};

const onCustomValueChange = fn();

/** Controlled by an app that can also set the color itself. */
function ControlledPicker(): ReactNode {
  const [value, setValue] = useState("violet");
  return (
    <View className="items-start gap-xs">
      <ColorSwatchPicker
        aria-label="Color"
        value={value}
        onValueChange={(nextValue) => {
          onCustomValueChange(nextValue);
          setValue(nextValue);
        }}
      >
        <ColorSwatch
          withLabel
          value="none"
          icon={<ProhibitRegularIcon />}
          label="No color"
        />
        <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
        <ColorSwatch value="#f472b6" color="#f472b6" label="Pink" />
        <CustomColorSwatch label="Other color" />
      </ColorSwatchPicker>
      <Button
        text="Set the short form"
        onPress={() => {
          setValue("#0AF");
        }}
      />
    </View>
  );
}

export const CustomColorTestsColorSwatchPickerStory: ThisStory = {
  name: "ColorSwatchPicker Custom Color Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Any other color">
        <ControlledPicker />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onCustomValueChange.mockClear();
    const canvas = within(canvasElement);
    const none = canvas.getByRole("radio", { name: "No color" });
    const violet = canvas.getByRole("radio", { name: "Violet" });
    const pink = canvas.getByRole("radio", { name: "Pink" });
    const other = canvas.getByRole("radio", { name: "Other color" });
    const input =
      canvasElement.querySelector<HTMLInputElement>("input[type=color]");
    if (!input) throw new Error("No color input in the picker");

    // Counted, and kept from opening a picker that no test can close.
    const onOpen = fn((event: Event) => {
      event.preventDefault();
    });
    input.addEventListener("click", onOpen);

    await expect(none).toHaveTextContent("No color");
    await expect(violet).toBeChecked();
    await expect(other).not.toBeChecked();

    // The arrows go through the swatch without opening anything nor selecting.
    violet.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(pink).toBeChecked());
    await expect(other).not.toBeChecked();
    await userEvent.keyboard("{ArrowRight}");
    await expect(other).toHaveFocus();
    await expect(other).not.toBeChecked();
    await expect(pink).toBeChecked();
    await expect(onOpen).not.toHaveBeenCalled();

    // Enter, Space and a press open the browser's picker.
    await userEvent.keyboard("{Enter}");
    await expect(onOpen).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    await expect(onOpen).toHaveBeenCalledTimes(2);
    await userEvent.click(other);
    await expect(onOpen).toHaveBeenCalledTimes(3);
    await expect(pink).toBeChecked();

    // A color of its own selects it and is shown.
    await fireEvent.input(input, { target: { value: "#0f766e" } });
    await waitFor(() => expect(other).toBeChecked());
    await expect(pink).not.toBeChecked();
    await expect(onCustomValueChange).toHaveBeenLastCalledWith("#0f766e");
    await expect(
      other.querySelector<HTMLElement>("[style*='background-color']")?.style
        .backgroundColor,
    ).toBe("rgb(15, 118, 110)");

    // Selected, it is the Tab stop and a press opens the picker on its color.
    await userEvent.click(other);
    await expect(onOpen).toHaveBeenCalledTimes(4);
    await expect(input).toHaveValue("#0f766e");
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(none).toBeChecked());
    await expect(other).not.toBeChecked();

    // A color that a swatch has as its value is that swatch.
    await fireEvent.input(input, { target: { value: "#f472b6" } });
    await waitFor(() => expect(pink).toBeChecked());
    await expect(other).not.toBeChecked();

    // A color input reads the long form only.
    await userEvent.click(
      canvas.getByRole("button", { name: "Set the short form" }),
    );
    await waitFor(() => expect(other).toBeChecked());
    await expect(input).toHaveValue("#00aaff");
  },
};
