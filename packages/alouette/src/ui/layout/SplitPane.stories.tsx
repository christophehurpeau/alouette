import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Box } from "../containers/Box";
import { ScrollView } from "../primitives/ScrollView";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { finishAnimations } from "../story-components/finishAnimations";
import { SplitPane, type SplitPaneProps } from "./SplitPane";

type ThisStory = StoryObj<typeof SplitPane>;

export default {
  title: "alouette/Layout/SplitPane",
  component: SplitPane,
  parameters: {
    componentSubtitle:
      "Two panes side by side, or one above the other, with a divider the user moves to share the room between them.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<SplitPane
  aria-label="Sightings"
  className="flex-1"
  defaultSize={storedSize ?? 35}
  min={20}
  max={60}
  onSizeCommit={storeSize}
>
  <ScrollView className="flex-1">{list}</ScrollView>
  <ScrollView className="flex-1">{detail}</ScrollView>
</SplitPane>
~~~

- The size is the first pane's percentage of the container, so it survives a resized window
- \`onSizeCommit\` fires once the user is done: the app stores the size there
- On web, the arrows move the divider, Home and End go to the bounds, Enter folds the first pane to \`min\` and brings it back
- A double click, or a double tap, resets to \`defaultSize\`
- Each pane clips: one whose content can overflow holds a \`ScrollView\``,
      },
    },
  },
} satisfies Meta<typeof SplitPane>;

interface DemoFrameProps {
  children: ReactNode;
}

function DemoFrame({ children }: DemoFrameProps): ReactNode {
  return <Box className="surface h-[280px] p-0">{children}</Box>;
}

function DemoList(): ReactNode {
  return (
    <View className="flex-1 gap-sm p-m">
      <Text className="font-body-bold" numberOfLines={1}>
        Greater flamingo
      </Text>
      <Text numberOfLines={1}>Common crane</Text>
      <Text numberOfLines={1}>Eurasian spoonbill</Text>
    </View>
  );
}

function DemoDetail(): ReactNode {
  return (
    <View className="flex-1 gap-sm p-m">
      <Text className="font-heading-bold text-xl" numberOfLines={1}>
        Greater flamingo
      </Text>
      <Paragraph>
        Flamingos gather on the salt lagoons from April. Count them from the
        dyke at first light, before the wind rises.
      </Paragraph>
    </View>
  );
}

interface DemoSightingsProps {
  label: string;
}

/** Taller than its pane, so it scrolls. */
function DemoSightings({ label }: DemoSightingsProps): ReactNode {
  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-m p-m">
      {Array.from({ length: 24 }, (_, index) => (
        <Text key={index} numberOfLines={1}>
          {`${label} ${String(index + 1)}`}
        </Text>
      ))}
    </ScrollView>
  );
}

function DemoSplitPane(props: Omit<SplitPaneProps, "children">): ReactNode {
  return (
    <DemoFrame>
      <SplitPane {...props} className="flex-1">
        <DemoList />
        <DemoDetail />
      </SplitPane>
    </DemoFrame>
  );
}

export const PreviewSplitPaneStory: ThisStory = {
  name: "SplitPane Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "Sightings",
    defaultSize: 35,
    min: 20,
    max: 60,
    onSizeCommit: fn(),
  },
  render: ({ children, ...args }) => <DemoSplitPane {...args} />,
};

export const VariantsSplitPaneStory: ThisStory = {
  name: "SplitPane Variants",
  render: () => (
    <Story>
      <Story.Section title="Horizontal">
        <DemoSplitPane aria-label="Sightings" defaultSize={35} />
      </Story.Section>

      <Story.Section title="Vertical">
        <DemoSplitPane
          orientation="vertical"
          aria-label="Sightings"
          defaultSize={45}
        />
      </Story.Section>

      <Story.Section title="States">
        <StoryGrid.Row flexWrap breakpoint="medium">
          {([undefined, "hover", "focus", "press"] as const).map((state) => (
            <StoryGrid.Col key={state ?? "default"} title={stateTitle(state)}>
              <View className="w-[240px]">
                <DemoSplitPane aria-label="Sightings" forceStyle={state} />
              </View>
            </StoryGrid.Col>
          ))}
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="At its min and max">
        <DemoSplitPane
          aria-label="Smallest sightings"
          defaultSize={0}
          min={25}
          max={60}
        />
        <DemoSplitPane
          aria-label="Largest sightings"
          defaultSize={100}
          min={25}
          max={60}
        />
      </Story.Section>

      <Story.Section title="Folded away">
        <DemoSplitPane aria-label="Sightings" defaultSize={0} min={0} />
        <DemoSplitPane aria-label="Sightings" defaultSize={100} max={100} />
        <DemoSplitPane
          orientation="vertical"
          aria-label="Sightings"
          defaultSize={0}
          min={0}
          forceStyle="focus"
        />
      </Story.Section>

      <Story.Section title="Scrolling content">
        <DemoFrame>
          <SplitPane aria-label="Sightings" defaultSize={40} className="flex-1">
            <DemoSightings label="Sighting" />
            <DemoSightings label="Observation from the north dyke" />
          </SplitPane>
        </DemoFrame>
      </Story.Section>

      <Story.Section title="Nested">
        <DemoFrame>
          <SplitPane
            orientation="vertical"
            aria-label="Upper half"
            defaultSize={70}
            className="flex-1"
          >
            <SplitPane
              aria-label="Sightings"
              defaultSize={35}
              className="flex-1"
            >
              <DemoList />
              <DemoDetail />
            </SplitPane>
            <DemoSightings label="Observation" />
          </SplitPane>
        </DemoFrame>
      </Story.Section>
    </Story>
  ),
};

interface ControlledSplitPaneProps {
  onSizeChange: (size: number) => void;
  onSizeCommit: (size: number) => void;
}

function ControlledSplitPane({
  onSizeChange,
  onSizeCommit,
}: ControlledSplitPaneProps): ReactNode {
  const [size, setSize] = useState(30);
  return (
    <DemoSplitPane
      aria-label="Controlled"
      size={size}
      defaultSize={50}
      min={20}
      max={70}
      onSizeChange={(next) => {
        onSizeChange(next);
        setSize(next);
      }}
      onSizeCommit={onSizeCommit}
    />
  );
}

export const TestsSplitPaneStory: ThisStory = {
  name: "SplitPane Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSizeChange: fn(), onSizeCommit: fn() },
  render: ({ onSizeChange, onSizeCommit }) => (
    <Story noDarkMode>
      <Story.Section title="Controlled">
        <ControlledSplitPane
          onSizeChange={onSizeChange!}
          onSizeCommit={onSizeCommit!}
        />
      </Story.Section>
      <Story.Section title="Vertical">
        <DemoSplitPane
          orientation="vertical"
          aria-label="Vertical"
          onSizeCommit={onSizeCommit}
        />
      </Story.Section>
      <Story.Section title="Folding away">
        <DemoSplitPane aria-label="Folding" defaultSize={40} min={0} />
      </Story.Section>
      <Story.Section title="Nested">
        <DemoFrame>
          <SplitPane
            orientation="vertical"
            aria-label="Outer"
            className="flex-1"
          >
            <SplitPane aria-label="Inner" className="flex-1">
              <DemoList />
              <DemoDetail />
            </SplitPane>
            <DemoSightings label="Observation" />
          </SplitPane>
        </DemoFrame>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement);
    const readDivider = (name: string): HTMLElement =>
      canvas.getByRole("separator", { name });
    const readPane = (divider: HTMLElement): HTMLElement =>
      canvasElement.ownerDocument.getElementById(
        divider.getAttribute("aria-controls")!,
      )!;
    const expectSize = async (
      divider: HTMLElement,
      size: number,
    ): Promise<void> => {
      await expect(divider).toHaveAttribute("aria-valuenow", String(size));
      finishAnimations();
      const pane = readPane(divider).getBoundingClientRect();
      const container =
        readPane(divider).parentElement!.getBoundingClientRect();
      const share =
        divider.getAttribute("aria-orientation") === "vertical"
          ? pane.width / container.width
          : pane.height / container.height;
      await expect(Math.abs(share * 100 - size)).toBeLessThan(1);
    };
    const controlled = readDivider("Controlled");
    const vertical = readDivider("Vertical");

    await step("the divider is a named splitter with its value", async () => {
      await expect(controlled).toHaveAttribute("aria-orientation", "vertical");
      await expect(controlled).toHaveAttribute("aria-valuemin", "20");
      await expect(controlled).toHaveAttribute("aria-valuemax", "70");
      await expectSize(controlled, 30);
      await expect(vertical).toHaveAttribute("aria-orientation", "horizontal");
      await expectSize(vertical, 50);
    });

    await step("its hit area lies over the panes, centered", async () => {
      const isTouch = matchMedia("(pointer: coarse)").matches;
      const expected = isTouch ? 44 : 12;
      const hitArea = controlled.getBoundingClientRect();
      await expect(hitArea.width).toBeGreaterThanOrEqual(expected);
      await expect(
        vertical.getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(expected);
      const paneRight = readPane(controlled).getBoundingClientRect().right;
      const secondLeft =
        controlled.nextElementSibling!.getBoundingClientRect().left;
      // Only the hairline takes room between the panes.
      await expect(Math.abs(secondLeft - paneRight - 1)).toBeLessThan(0.1);
      await expect(
        Math.abs((hitArea.left + hitArea.right) / 2 - paneRight - 0.5),
      ).toBeLessThan(0.1);
    });

    await step("the keyboard moves it, within the bounds", async () => {
      await userEvent.tab();
      await expect(controlled).toHaveFocus();
      await expect(getComputedStyle(controlled).outlineWidth).toBe("0px");
      const grip = controlled.firstElementChild!.firstElementChild!;
      await expect(getComputedStyle(grip).outlineWidth).toBe("2px");

      await userEvent.keyboard("{ArrowRight}");
      await expectSize(controlled, 35);
      await expect(args.onSizeCommit).toHaveBeenLastCalledWith(35);
      await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
      await expectSize(controlled, 25);
      await userEvent.keyboard("{ArrowUp}{ArrowDown}");
      await expectSize(controlled, 25);
      await userEvent.keyboard("{End}");
      await expectSize(controlled, 70);
      const commitCount = (args.onSizeCommit as ReturnType<typeof fn>).mock
        .calls.length;
      await userEvent.keyboard("{ArrowRight}");
      await expectSize(controlled, 70);
      await expect(args.onSizeCommit).toHaveBeenCalledTimes(commitCount);
      await userEvent.keyboard("{Home}");
      await expectSize(controlled, 20);

      vertical.focus();
      await userEvent.keyboard("{ArrowDown}");
      await expectSize(vertical, 55);
      await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowLeft}");
      await expectSize(vertical, 45);
    });

    await step("Enter folds the first pane and brings it back", async () => {
      const folding = readDivider("Folding");
      folding.focus();
      await userEvent.keyboard("{ArrowRight}{Enter}");
      await expectSize(folding, 0);
      await waitFor(async () => {
        await expect(readPane(folding)).not.toBeVisible();
      });
      await userEvent.keyboard("{Enter}");
      await expectSize(folding, 45);
      await expect(readPane(folding)).toBeVisible();
    });

    const drag = async (
      divider: HTMLElement,
      ...distancesPx: { x?: number; y?: number }[]
    ): Promise<void> => {
      const { left, top } = divider.getBoundingClientRect();
      const pointer = userEvent.setup();
      await pointer.pointer({
        keys: "[MouseLeft>]",
        target: divider,
        coords: { clientX: left, clientY: top },
      });
      for (const { x = 0, y = 0 } of distancesPx) {
        // The capture keeps the divider the target, wherever the pointer goes.
        await pointer.pointer({
          target: divider,
          coords: { clientX: left + x, clientY: top + y },
        });
      }
      await pointer.pointer({ keys: "[/MouseLeft]", target: divider });
    };

    await step("a drag follows the pointer and commits once", async () => {
      const { width } =
        readPane(controlled).parentElement!.getBoundingClientRect();
      const onSizeCommit = args.onSizeCommit as ReturnType<typeof fn>;
      const onSizeChange = args.onSizeChange as ReturnType<typeof fn>;
      onSizeCommit.mockClear();
      onSizeChange.mockClear();
      await drag(controlled, { x: width * 0.1 }, { x: width * 0.2 });
      await expectSize(controlled, 40);
      await expect(onSizeChange).toHaveBeenCalledTimes(2);
      await expect(onSizeCommit).toHaveBeenCalledTimes(1);

      await drag(controlled, { x: width });
      await expectSize(controlled, 70);
      await drag(controlled, { x: -width });
      await expectSize(controlled, 20);

      const { height } =
        readPane(vertical).parentElement!.getBoundingClientRect();
      await drag(vertical, { y: height * 0.2 });
      await expectSize(vertical, 65);
    });

    await step("a double click resets it", async () => {
      const onSizeCommit = args.onSizeCommit as ReturnType<typeof fn>;
      onSizeCommit.mockClear();
      await userEvent.click(controlled);
      await expectSize(controlled, 20);
      await expect(onSizeCommit).not.toHaveBeenCalled();
      await userEvent.dblClick(vertical);
      await expectSize(vertical, 50);
      await expect(onSizeCommit).toHaveBeenCalledTimes(1);
      await expect(onSizeCommit).toHaveBeenLastCalledWith(50);
    });

    await step("a nested one moves on its own", async () => {
      const inner = readDivider("Inner");
      const outer = readDivider("Outer");
      inner.focus();
      await userEvent.keyboard("{ArrowLeft}{ArrowDown}");
      await expectSize(inner, 45);
      await expectSize(outer, 50);
      outer.focus();
      await userEvent.keyboard("{ArrowDown}");
      await expectSize(outer, 55);
      await expectSize(inner, 45);
      // The inner one fills the outer's first pane.
      await expect(
        readPane(inner).parentElement!.getBoundingClientRect().height,
      ).toBeCloseTo(readPane(outer).getBoundingClientRect().height, 0);
    });
  },
};
