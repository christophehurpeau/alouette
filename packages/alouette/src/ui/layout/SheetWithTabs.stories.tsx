import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BinocularsRegularIcon } from "alouette-icons/phosphor-icons/Binoculars";
import { ChartBarRegularIcon } from "alouette-icons/phosphor-icons/ChartBar";
import { MapPinRegularIcon } from "alouette-icons/phosphor-icons/MapPin";
import { type ReactNode, useState } from "react";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { InputText } from "../inputs/InputText";
import { ScrollView } from "../primitives/ScrollView";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { SheetTab } from "./SheetTab";
import { SheetWithTabs, type SheetWithTabsProps } from "./SheetWithTabs";

type ThisStory = StoryObj<typeof SheetWithTabs>;

export default {
  title: "alouette/Layout/SheetWithTabs",
  component: SheetWithTabs,
  parameters: {
    componentSubtitle:
      "The last column of a row: a raised sheet with its tabs down its right side, which folds to its tabs.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<View className="flex-1 flex-row bg-lowered">
  <View className="my-xs ml-xs min-w-0 flex-1 rounded-sm bg-screen shadow-s">
    {screen}
  </View>
  <SheetWithTabs
    aria-label="Panels"
    value={panel}
    onValueChange={setPanel}
    className="max-w-[420px]"
    tabs={
      <>
        <SheetTab value="sightings" label="Sightings" icon={<BinocularsRegularIcon />} />
        <SheetTab value="places" label="Places" icon={<MapPinRegularIcon />} />
      </>
    }
  >
    {panel === "places" ? <Places /> : <Sightings />}
  </SheetWithTabs>
</View>
~~~

- The row has the lowered ground, open or folded, and the screen is a raised panel on it
- Pressing the shown tab again folds the sheet: \`onValueChange\` is called with \`null\`
- The sheet has the ground of a screen, so a \`surface\` in it is raised
- The content stays mounted while the sheet is folded, so its state and its scroll position survive`,
      },
    },
  },
} satisfies Meta<typeof SheetWithTabs>;

function DemoTabs(): ReactNode {
  return (
    <>
      <SheetTab
        value="sightings"
        label="Sightings"
        icon={<BinocularsRegularIcon />}
      />
      <SheetTab value="places" label="Places" icon={<MapPinRegularIcon />} />
      <SheetTab
        value="reports"
        label="Reports"
        icon={<ChartBarRegularIcon />}
      />
    </>
  );
}

function DemoPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): ReactNode {
  return (
    <View className="gap-sm p-m">
      <Text className="font-heading-bold text-lg">{title}</Text>
      {children}
    </View>
  );
}

function DemoCard({
  title,
  details,
}: {
  title: string;
  details: string;
}): ReactNode {
  return (
    <Box className="surface surface-sm gap-xs">
      <Text className="font-body-bold">{title}</Text>
      <Text className="text-sm text-muted">{details}</Text>
    </Box>
  );
}

function DemoSightings(): ReactNode {
  return (
    <DemoPanel title="Sightings">
      <DemoCard title="Greater flamingo" details="214 birds, 12 ringed" />
      <DemoCard title="Black-winged stilt" details="38 birds, 2 nests" />
    </DemoPanel>
  );
}

function DemoPlaces(): ReactNode {
  return (
    <DemoPanel title="Places">
      <DemoCard title="Salt lagoons" details="Best seen from the dyke" />
      <Box className="surface surface-sm">
        <InputText aria-label="Note" placeholder="Add a note" />
      </Box>
    </DemoPanel>
  );
}

function DemoReports(): ReactNode {
  return (
    <DemoPanel title="Reports">
      <DemoCard title="April count" details="252 birds over 6 mornings" />
    </DemoPanel>
  );
}

/** Taller than the sheet, so it scrolls. */
function DemoLongSightings(): ReactNode {
  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-sm p-m">
      {Array.from({ length: 12 }, (_, index) => (
        <Box key={index} className="surface surface-sm">
          <Text>{`Sighting ${String(index + 1)}`}</Text>
        </Box>
      ))}
    </ScrollView>
  );
}

interface DemoContentProps {
  value: string | null;
  sightings: ReactNode;
}

function DemoContent({ value, sightings }: DemoContentProps): ReactNode {
  switch (value) {
    case "places":
      return <DemoPlaces />;
    case "reports":
      return <DemoReports />;
    case null:
    default:
      return sightings;
  }
}

interface DemoRowProps extends Partial<
  Omit<SheetWithTabsProps, "onValueChange" | "children">
> {
  /** The content of the Sightings tab. */
  sightings?: ReactNode;
  /** Without the screen beside it, for the sheet to fill the row. */
  alone?: boolean;
}

function DemoRow({
  alone = false,
  value: initialValue = null,
  sightings = <DemoSightings />,
  tabs = <DemoTabs />,
  ...props
}: DemoRowProps): ReactNode {
  const [value, setValue] = useState(initialValue);
  return (
    <View className="h-[340px] flex-row justify-end bg-lowered">
      {alone ? null : (
        <View className="my-xs ml-xs min-w-0 flex-1 gap-sm rounded-sm bg-screen p-m shadow-s">
          <Text className="font-heading-bold text-xl">Camargue wetlands</Text>
          <Paragraph>
            Flamingos gather on the salt lagoons from April. Count them from the
            dyke at first light, before the wind rises.
          </Paragraph>
        </View>
      )}
      <SheetWithTabs
        aria-label="Panels"
        tabs={tabs}
        {...props}
        value={value}
        onValueChange={setValue}
      >
        <DemoContent value={value} sightings={sightings} />
      </SheetWithTabs>
    </View>
  );
}

export const PreviewSheetWithTabsStory: ThisStory = {
  name: "SheetWithTabs Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Panels", value: "places" },
  render: ({ "aria-label": ariaLabel, value, className }) => (
    <DemoRow aria-label={ariaLabel} value={value} className={className} />
  ),
};

export const VariantsSheetWithTabsStory: ThisStory = {
  name: "SheetWithTabs Variants",
  render: () => (
    <Story>
      <Story.Section title="Shown tab">
        <DemoRow value="sightings" />
        <DemoRow value="places" />
        <DemoRow value="reports" />
      </Story.Section>

      <Story.Section title="Folded">
        <DemoRow value={null} />
      </Story.Section>

      <Story.Section title="Width of its own">
        <DemoRow value="places" className="max-w-[320px]" />
      </Story.Section>

      <Story.Section title="Scrolling content">
        <DemoRow value="sightings" sightings={<DemoLongSightings />} />
      </Story.Section>

      <Story.Section title="One tab">
        <DemoRow
          value="places"
          tabs={
            <SheetTab
              value="places"
              label="Places"
              icon={<MapPinRegularIcon />}
            />
          }
        />
      </Story.Section>

      <Story.Section title="Disabled tabs">
        <DemoRow
          value="sightings"
          tabs={
            <>
              <SheetTab
                value="sightings"
                label="Sightings"
                icon={<BinocularsRegularIcon />}
              />
              <SheetTab
                disabled
                value="places"
                label="Places"
                icon={<MapPinRegularIcon />}
              />
              <SheetTab
                value="reports"
                label="Reports"
                icon={<ChartBarRegularIcon />}
                disabledReason="Reports open once the season is over"
              />
            </>
          }
        />
      </Story.Section>

      <Story.Section title="Narrow row, filled by the sheet">
        <View className="w-[320px]">
          <DemoRow alone value="places" />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <DemoRow value="places" />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

export const TestsSheetWithTabsStory: ThisStory = {
  name: "SheetWithTabs Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Showing and folding">
        <DemoRow value="sightings" className="max-w-[320px]" />
      </Story.Section>
      <Story.Section title="Scrolling content">
        <DemoRow
          value="sightings"
          aria-label="Scrolled panels"
          sightings={<DemoLongSightings />}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const tabs = within(canvas.getByRole("group", { name: "Panels" }));
    const sightings = tabs.getByRole("button", { name: "Sightings" });
    const places = tabs.getByRole("button", { name: "Places" });

    await step("each tab is a touch target", async () => {
      for (const tab of tabs.getAllByRole("button")) {
        const { width, height } = tab.getBoundingClientRect();
        await expect(width).toBeGreaterThanOrEqual(44);
        await expect(height).toBeGreaterThanOrEqual(44);
      }
    });

    await step("the shown tab names the content", async () => {
      await expect(sightings).toHaveAttribute("aria-expanded", "true");
      const content = canvas.getAllByRole("region", { name: "Sightings" })[0]!;
      await expect(content).toContainElement(
        canvas.getByText("Greater flamingo"),
      );
      await expect(sightings).toHaveAttribute("aria-controls", content.id);
    });

    await step("another tab takes its place, with its content", async () => {
      await userEvent.click(places);
      await expect(places).toHaveAttribute("aria-expanded", "true");
      await expect(sightings).toHaveAttribute("aria-expanded", "false");
      await expect(
        canvas.getByRole("region", { name: "Places" }),
      ).toContainElement(canvas.getByRole("textbox", { name: "Note" }));
      await expect(canvas.queryByText("Greater flamingo")).toBeNull();
    });

    const note = canvas.getByRole("textbox", { name: "Note" });
    await userEvent.type(note, "ringed");

    await step("the shape is joined to the shown tab", async () => {
      finishAnimations();
      const shapes = [
        ...canvasElement.querySelectorAll<HTMLElement>(
          '[aria-hidden="true"] .opacity-100',
        ),
      ];
      await expect(shapes[0]!.getBoundingClientRect()).toEqual(
        places.getBoundingClientRect(),
      );
    });

    await step("pressed again, it folds the sheet", async () => {
      const screen = canvas
        .getAllByText("Camargue wetlands")[0]!
        .getBoundingClientRect().width;
      await userEvent.click(places);
      await expect(places).toHaveAttribute("aria-expanded", "false");
      await expect(places).not.toHaveAttribute("aria-controls");
      await expect(note).not.toBeVisible();
      await expect(
        canvas.getAllByText("Camargue wetlands")[0]!.getBoundingClientRect()
          .width,
      ).toBeGreaterThan(screen);
      // Out of the keyboard's way too: the screen has nothing to focus.
      await userEvent.tab({ shift: true });
      await expect(sightings).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(note).not.toHaveFocus();
    });

    await step("the keyboard opens it, its content as it was", async () => {
      places.focus();
      await userEvent.keyboard("{Enter}");
      await expect(places).toHaveAttribute("aria-expanded", "true");
      await expect(places).toHaveFocus();
      await expect(note).toBeVisible();
      await expect(note).toHaveValue("ringed");
    });

    await step("the content keeps its scroll position", async () => {
      const scrolledTabs = within(
        canvas.getByRole("group", { name: "Scrolled panels" }),
      );
      const tab = scrolledTabs.getByRole("button", { name: "Sightings" });
      const scroller = canvas
        .getByText("Sighting 1")
        .closest<HTMLElement>('[role="region"] > *')!;
      await expect(scroller.scrollHeight).toBeGreaterThan(
        scroller.clientHeight,
      );
      scroller.scrollTop = 200;
      await userEvent.click(tab);
      await expect(tab).toHaveAttribute("aria-expanded", "false");
      await userEvent.click(tab);
      await waitFor(async () => {
        await expect(scroller.scrollTop).toBe(200);
      });
    });
  },
};
