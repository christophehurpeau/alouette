import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { Meter, type MeterProps, type MeterStatus } from "./Meter";

type ThisStory = StoryObj<typeof Meter>;

export default {
  title: "alouette/Feedback/Meter",
  component: Meter,
  parameters: {
    componentSubtitle:
      "A measurement within a known range, judged good or bad by its thresholds",
  },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    accent: {
      control: "select",
      options: ["neutral", "brand", "danger", "info", "success", "warning"],
    },
    size: { control: "select", options: ["xs", "sm", "md", "lg"] },
    segments: { control: { type: "number", min: 1 } },
  },
} satisfies Meta<typeof Meter>;

export const MeterPreviewStory: ThisStory = {
  name: "Meter Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { value: 42, label: "Storage", valueLabel: "42 GB of 100 GB" },
  render: (args) => (
    <View className="w-[320px]">
      <Meter {...args} />
    </View>
  ),
};

function StorageMeter({ value }: { value: number }): ReactNode {
  return (
    <Meter
      showStatus
      value={value}
      low={70}
      high={90}
      optimum={0}
      label="Storage"
      valueLabel={`${value} GB of 100 GB`}
    />
  );
}

function BatteryMeter({ value }: { value: number }): ReactNode {
  return (
    <Meter
      showStatus
      value={value}
      low={0.2}
      high={0.5}
      max={1}
      optimum={1}
      label="Battery"
      valueLabel={`${Math.round(value * 100)}%`}
    />
  );
}

function formatStrength(status: MeterStatus): string {
  switch (status) {
    case "danger":
      return "Weak";
    case "warning":
      return "Fair";
    case "success":
      return "Strong";
    // no default
  }
}

function PasswordStrengthMeter({
  value,
  ...meterProps
}: Pick<MeterProps, "size" | "value">): ReactNode {
  return (
    <Meter
      showStatus
      value={value}
      max={4}
      low={2}
      high={3}
      optimum={4}
      segments={4}
      label="Password strength"
      formatStatus={formatStrength}
      {...meterProps}
    />
  );
}

export const MeterVariantsStory: ThisStory = {
  name: "Meter Variants",
  render: () => (
    <Story>
      <Story.Section title="Reading">
        <View className="w-[320px] gap-l">
          <Meter value={42} aria-label="Bar alone" />
          <Meter value={42} label="Label alone" />
          <Meter
            value={42}
            aria-label="Value alone"
            valueLabel="42 GB of 100 GB"
          />
          <Meter value={42} label="Storage" valueLabel="42 GB of 100 GB" />
        </View>
      </Story.Section>

      <Story.Section title="Bounds">
        <View className="w-[320px] gap-l">
          <Meter value={0} label="Seats" valueLabel="0 of 100" />
          <Meter value={1} label="Seats" valueLabel="1 of 100" />
          <Meter value={100} label="Seats" valueLabel="100 of 100" />
          <Meter value={120} label="Seats" valueLabel="120 of 100" />
        </View>
      </Story.Section>

      <Story.Section title="Lower is better">
        <View className="w-[320px] gap-l">
          <StorageMeter value={42} />
          <StorageMeter value={82} />
          <StorageMeter value={96} />
        </View>
      </Story.Section>

      <Story.Section title="Higher is better">
        <View className="w-[320px] gap-l">
          <BatteryMeter value={0.8} />
          <BatteryMeter value={0.35} />
          <BatteryMeter value={0.1} />
        </View>
      </Story.Section>

      <Story.Section title="Middle is better">
        <View className="w-[320px] gap-l">
          <Meter
            showStatus
            value={45}
            low={30}
            high={60}
            label="Humidity"
            valueLabel="45%"
          />
          <Meter
            showStatus
            value={75}
            low={30}
            high={60}
            label="Humidity"
            valueLabel="75%"
          />
        </View>
      </Story.Section>

      <Story.Section title="Status not shown">
        <View className="w-[320px]">
          <Meter
            value={96}
            low={70}
            high={90}
            optimum={0}
            label="Storage"
            valueLabel="96 GB of 100 GB"
          />
        </View>
      </Story.Section>

      <Story.Section title="Segments">
        <View className="w-[320px] gap-l">
          <PasswordStrengthMeter value={1} />
          <PasswordStrengthMeter value={2} />
          <PasswordStrengthMeter value={4} />
          <Meter
            value={3.4}
            max={5}
            segments={5}
            label="Rating"
            valueLabel="3.4 of 5"
          />
          <Meter value={0} max={5} segments={5} aria-label="No rating" />
        </View>
      </Story.Section>

      <Story.Section title="Sizes">
        <View className="w-[320px] gap-l">
          <Meter value={42} label="xs" size="xs" />
          <Meter value={42} label="sm" size="sm" />
          <Meter value={42} label="md" size="md" />
          <Meter value={42} label="lg" size="lg" />
          <PasswordStrengthMeter value={2} size="sm" />
        </View>
      </Story.Section>

      <Story.Section title="Accent">
        <View className="w-[320px] gap-l">
          <Meter value={42} label="Neutral" accent="neutral" />
          <Meter value={42} label="Info" accent="info" />
          <Meter
            showStatus
            value={96}
            low={70}
            high={90}
            optimum={0}
            label="Over a status"
            accent="info"
          />
        </View>
      </Story.Section>

      <Story.Section title="On a surface">
        <Box className="surface w-[320px]">
          <StorageMeter value={82} />
        </Box>
        <Box accent="info" className="surface w-[320px]">
          <Meter value={42} label="Storage" valueLabel="42 GB of 100 GB" />
        </Box>
      </Story.Section>

      <Story.Section title="Narrow">
        <View className="w-[240px] gap-l">
          <Meter
            value={42}
            label="Continuous integration minutes this month"
            valueLabel="1,260 of 3,000"
          />
          <Meter
            value={42}
            label="Storage"
            valueLabel="42.3 GB of 100 GB, shared with octo-org"
          />
          <Meter
            showStatus
            value={96}
            low={70}
            high={90}
            optimum={0}
            segments={10}
            label="Storage"
            valueLabel="96 GB of 100 GB"
            formatStatus={() => "Almost full: uploads will soon be refused"}
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

function ChangingStorageMeter(): ReactNode {
  const [value, setValue] = useState(42);
  return (
    <>
      <StorageMeter value={value} />
      <Button
        text={value === 42 ? "Upload" : "Clean up"}
        onPress={() => {
          setValue((current) => (current === 42 ? 96 : 42));
        }}
      />
    </>
  );
}

export const MeterTestsStory: ThisStory = {
  name: "Meter Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Status">
        <View className="w-[320px] gap-l">
          <ChangingStorageMeter />
          <BatteryMeter value={0.35} />
          <Meter
            value={96}
            low={70}
            high={90}
            optimum={0}
            aria-label="Status not shown"
          />
        </View>
      </Story.Section>
      <Story.Section title="Range">
        <View className="w-[320px] gap-l">
          <Meter value={15} min={10} max={20} aria-label="From 10 to 20" />
          <Meter value={140} aria-label="Past the end" />
          <Meter value={-20} aria-label="Before the start" />
        </View>
      </Story.Section>
      <Story.Section title="Segments">
        <View className="w-[320px]">
          <PasswordStrengthMeter value={2} />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fillsOf = (meter: HTMLElement): HTMLElement[] => [
      ...meter.querySelectorAll<HTMLElement>("[style*='width']"),
    ];
    const firstFillOf = (meter: HTMLElement): HTMLElement => {
      const [fill] = fillsOf(meter);
      if (!fill) throw new TypeError("Expected a fill");
      return fill;
    };
    const fillRatioOf = (fill: HTMLElement): number => {
      const track = fill.closest(".overflow-hidden");
      if (!track) throw new TypeError("Expected a track");
      return (
        fill.getBoundingClientRect().width / track.getBoundingClientRect().width
      );
    };

    // Named by its visible label, announced with its value and its status.
    const storage = canvas.getByRole("meter", { name: "Storage" });
    await expect(storage).toHaveAttribute("aria-valuemin", "0");
    await expect(storage).toHaveAttribute("aria-valuemax", "100");
    await expect(storage).toHaveAttribute("aria-valuenow", "42");
    await expect(storage).toHaveAttribute(
      "aria-valuetext",
      "42 GB of 100 GB, Good",
    );
    await expect(within(storage).getByText("Good")).toBeVisible();
    const storageFill = firstFillOf(storage);
    finishAnimations();
    await expect(fillRatioOf(storageFill)).toBeCloseTo(0.42, 2);
    const goodColor = getComputedStyle(storageFill).backgroundColor;

    // The value moves into another region: same fill, another status.
    await userEvent.click(canvas.getByRole("button", { name: "Upload" }));
    await expect(storage).toHaveAttribute(
      "aria-valuetext",
      "96 GB of 100 GB, Critical",
    );
    await expect(within(storage).getByText("Critical")).toBeVisible();
    await waitFor(async () => {
      finishAnimations();
      await expect(fillRatioOf(storageFill)).toBeCloseTo(0.96, 2);
    });
    await expect(getComputedStyle(storageFill).backgroundColor).not.toBe(
      goodColor,
    );

    // A range of decimals is announced as is.
    const battery = canvas.getByRole("meter", { name: "Battery" });
    await expect(battery).toHaveAttribute("aria-valuenow", "0.35");
    await expect(battery).toHaveAttribute("aria-valuetext", "35%, Warning");

    // Without `showStatus` nor `valueLabel`, both are still announced.
    const silent = canvas.getByRole("meter", { name: "Status not shown" });
    await expect(silent).toHaveAttribute("aria-valuetext", "96%, Critical");
    await expect(within(silent).queryByText("Critical")).toBe(null);

    const offset = canvas.getByRole("meter", { name: "From 10 to 20" });
    await expect(offset).toHaveAttribute("aria-valuemin", "10");
    await expect(offset).toHaveAttribute("aria-valuenow", "15");
    await expect(offset).toHaveAttribute("aria-valuetext", "50%");

    // Out of range values are clamped, in the fill and in what is announced.
    const pastTheEnd = canvas.getByRole("meter", { name: "Past the end" });
    await expect(pastTheEnd).toHaveAttribute("aria-valuenow", "100");
    await expect(fillRatioOf(firstFillOf(pastTheEnd))).toBeCloseTo(1, 2);
    const beforeTheStart = canvas.getByRole("meter", {
      name: "Before the start",
    });
    await expect(beforeTheStart).toHaveAttribute("aria-valuenow", "0");
    await expect(fillRatioOf(firstFillOf(beforeTheStart))).toBe(0);

    const strength = canvas.getByRole("meter", { name: "Password strength" });
    await expect(strength).toHaveAttribute("aria-valuetext", "50%, Fair");
    await expect(fillsOf(strength).map(fillRatioOf)).toEqual([1, 1, 0, 0]);
  },
};
