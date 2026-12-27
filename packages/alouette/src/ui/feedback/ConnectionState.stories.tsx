import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { ConnectionState, type ConnectionStateStatus } from "./ConnectionState";

type ThisStory = StoryObj<typeof ConnectionState>;

// `connected` is a hidden state, so it only ever appears mid-transition: toggling
// away from it turns the pill green as it slides back out.
function InteractiveDemo(): ReactNode {
  const [state, setState] = useState<ConnectionStateStatus>("disconnected");
  const connected = state === "connected";
  return (
    <View className="gap-s">
      <Box className="relative h-16 overflow-hidden rounded-sm bg-lowered">
        <ConnectionState state={state}>
          {connected ? "Connected" : "Disconnected"}
        </ConnectionState>
      </Box>
      <Button
        accent={connected ? "danger" : "success"}
        text={connected ? "Disconnect" : "Connect"}
        onPress={() => {
          setState(connected ? "disconnected" : "connected");
        }}
      />
    </View>
  );
}

// The banner is absolutely positioned, so anchor each example in its own
// relative frame tall enough to reveal the pill.
function Frame({
  state,
  forceVisible,
  children,
}: {
  state: ConnectionStateStatus | null;
  forceVisible?: boolean;
  children: NonNullable<ReactNode>;
}): ReactNode {
  return (
    <View className="gap-xs">
      <Text className="text-muted text-sm">{state ?? "null"}</Text>
      <Box className="relative h-16 overflow-hidden rounded-sm bg-lowered">
        <ConnectionState state={state} forceVisible={forceVisible}>
          {children}
        </ConnectionState>
      </Box>
    </View>
  );
}

export default {
  title: "alouette/Feedback/ConnectionState",
  component: ConnectionState,
  parameters: {
    componentSubtitle:
      "Top-pinned banner that surfaces the network connection status",
  },
  argTypes: {
    state: {
      description: "Current connection status",
      control: "select",
      options: ["connected", "connecting", "disconnected", null],
    },
    forceHidden: {
      description: "Force the banner off-screen regardless of state",
      control: "boolean",
    },
    forceVisible: {
      description: "Keep the banner on-screen even when connected",
      control: "boolean",
    },
    children: { description: "Label shown in the pill", control: "text" },
  },
} satisfies Meta<typeof ConnectionState>;

export const ConnectionStatePreviewStory: ThisStory = {
  name: "ConnectionState Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { state: "disconnected", children: "Disconnected" },
  render: (args) => (
    <Box className="relative h-16 overflow-hidden rounded-sm bg-lowered">
      <ConnectionState {...args} />
    </Box>
  ),
};

export const ConnectionStateVariantsStory: ThisStory = {
  name: "ConnectionState Variants",
  render: () => (
    <Story>
      <Story.Section title="States">
        <Frame state="connecting">Reconnecting…</Frame>
        <Frame state="disconnected">Disconnected</Frame>
        <Frame forceVisible state="connected">
          Connected
        </Frame>
        <Frame state={null}>Unknown</Frame>
      </Story.Section>

      <Story.Section title="Long label, narrow frame">
        <View className="w-[320px]">
          <Frame state="disconnected">
            Connection lost: your changes are kept on this device until the
            server answers again
          </Frame>
        </View>
      </Story.Section>

      <Story.Section title="Interactive">
        <InteractiveDemo />
      </Story.Section>

      <Story.Section title="Force hidden">
        <Box className="relative h-16 overflow-hidden rounded-sm bg-lowered">
          <ConnectionState forceHidden state="disconnected">
            Disconnected
          </ConnectionState>
        </Box>
      </Story.Section>
    </Story>
  ),
};

export const ConnectionStateTestsStory: ThisStory = {
  name: "ConnectionState Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Short label">
        <Frame state="disconnected">Offline</Frame>
      </Story.Section>
      <Story.Section title="Long label, narrow frame">
        <View aria-label="Narrow frame" className="w-[320px]">
          <Frame state="connecting">
            Reconnecting to the server, your changes are kept on this device
          </Frame>
        </View>
      </Story.Section>
      <Story.Section title="Hidden">
        <Box className="relative h-16 overflow-hidden rounded-sm bg-lowered">
          <ConnectionState forceHidden state="disconnected">
            Hidden pill
          </ConnectionState>
        </Box>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // A live region, so a disconnect is announced.
    const statuses = canvas.getAllByRole("status");
    await expect(statuses).toHaveLength(3);
    for (const status of statuses) {
      await expect(status).toHaveAttribute("aria-live", "polite");
    }

    // Off-screen, the pill is not read.
    await expect(
      canvas.getByText("Hidden pill").closest('[aria-hidden="true"]'),
    ).not.toBe(null);
    const short = canvas.getByText("Offline");
    await expect(short.closest('[aria-hidden="true"]')).toBe(null);

    // The pill sizes to its label from a minimum width, and a label too long
    // for the screen truncates on its one line rather than spilling out.
    const shortPill = short.parentElement;
    if (!shortPill) throw new Error("Expected the short pill");
    await expect(shortPill.getBoundingClientRect().width).toBe(200);
    const long = canvas.getByText(
      "Reconnecting to the server, your changes are kept on this device",
    );
    const longPill = long.parentElement;
    if (!longPill) throw new Error("Expected the long pill");
    await expect(longPill.getBoundingClientRect().height).toBe(
      shortPill.getBoundingClientRect().height,
    );
    await expect(long.getBoundingClientRect().height).toBe(22);
    await expect(long.scrollHeight).toBeLessThanOrEqual(long.clientHeight);
    await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
    const frame = canvas.getByLabelText("Narrow frame").getBoundingClientRect();
    await expect(longPill.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      frame.left,
    );
    await expect(longPill.getBoundingClientRect().right).toBeLessThanOrEqual(
      frame.right,
    );
  },
};
