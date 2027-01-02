import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BinocularsDuotoneIcon,
  BinocularsRegularIcon,
} from "alouette-icons/phosphor-icons/Binoculars";
import {
  ChartBarDuotoneIcon,
  ChartBarRegularIcon,
} from "alouette-icons/phosphor-icons/ChartBar";
import {
  MapPinDuotoneIcon,
  MapPinRegularIcon,
} from "alouette-icons/phosphor-icons/MapPin";
import { type ReactNode, useState } from "react";
import { twMerge } from "../../core/twMerge";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { InputText } from "../inputs/InputText";
import { ScrollView } from "../primitives/ScrollView";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { SheetTab, type SheetTabProps } from "./SheetTab";
import {
  SheetWithTabs,
  type SheetWithTabsNavigationProps,
  type SheetWithTabsPanelsProps,
} from "./SheetWithTabs";

type ThisStory = StoryObj<typeof SheetWithTabs>;

export default {
  title: "alouette/Layout/SheetWithTabs",
  component: SheetWithTabs,
  parameters: {
    componentSubtitle:
      "A raised sheet joined to its shown tab: panels beside a screen, which fold to their tabs, or the destinations of an app around its page.",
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

With \`navigation\`, the tabs are links between destinations and the sheet holds the page:

~~~tsx
<View className="flex-1 bg-lowered">
  <SheetWithTabs
    navigation
    aria-label="Main"
    side="top"
    variant="label"
    value={pathname}
    onValueChange={router.push}
    tabs={
      <>
        <SheetTab href="/sightings" label="Sightings" icon={<BinocularsRegularIcon />} count={3} />
        <SheetTab href="/places" label="Places" icon={<MapPinRegularIcon />} />
      </>
    }
  >
    {page}
  </SheetWithTabs>
</View>
~~~

- The row has the lowered ground, open or folded, and the screen is a raised panel on it
- \`side\` is where the tabs stand: down the \`right\` or the \`left\`, or along the \`top\`; \`variant="label"\` shows their text
- Pressing the shown tab again folds the sheet: \`onValueChange\` is called with \`null\`
- The sheet has the ground of a screen, so a \`surface\` in it is raised
- At rest, a tab is tucked behind the sheet; hovered, it comes out of it. Give it its duotone \`activeIcon\`, which fills on the way
- The content stays mounted while the sheet is folded, so its state and its scroll position survive`,
      },
    },
  },
  argTypes: {
    side: { control: "inline-radio", options: ["right", "left", "top"] },
    variant: { control: "inline-radio", options: ["icon", "label"] },
    stretch: { control: "boolean" },
    disabled: { control: "boolean" },
    accent: {
      control: "select",
      options: [undefined, "brand", "danger", "info", "success", "warning"],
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
        activeIcon={<BinocularsDuotoneIcon />}
      />
      <SheetTab
        value="places"
        label="Places"
        icon={<MapPinRegularIcon />}
        activeIcon={<MapPinDuotoneIcon />}
      />
      <SheetTab
        value="reports"
        label="Reports"
        icon={<ChartBarRegularIcon />}
        activeIcon={<ChartBarDuotoneIcon />}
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

function DemoScreen({ className }: { className: string }): ReactNode {
  return (
    <View
      className={twMerge(
        "min-h-0 min-w-0 flex-1 gap-sm rounded-sm bg-screen p-m shadow-s",
        className,
      )}
    >
      <Text className="font-heading-bold text-xl">Camargue wetlands</Text>
      <Paragraph>
        Flamingos gather on the salt lagoons from April. Count them from the
        dyke at first light, before the wind rises.
      </Paragraph>
    </View>
  );
}

interface DemoRowProps extends Partial<
  Omit<SheetWithTabsPanelsProps, "navigation" | "onValueChange" | "children">
> {
  /** The content of the Sightings tab. */
  sightings?: ReactNode;
  /** Without the screen beside it, for the sheet to fill the row. */
  alone?: boolean;
}

function DemoRow({
  alone = false,
  value: initialValue = null,
  side = "right",
  sightings = <DemoSightings />,
  tabs = <DemoTabs />,
  ...props
}: DemoRowProps): ReactNode {
  const [value, setValue] = useState(initialValue);
  return (
    <View
      className={
        side === "left"
          ? "h-[340px] flex-row-reverse justify-end bg-lowered"
          : "h-[340px] flex-row justify-end bg-lowered"
      }
    >
      {alone ? null : (
        <DemoScreen
          className={side === "left" ? "my-xs mr-xs" : "my-xs ml-xs"}
        />
      )}
      <SheetWithTabs
        aria-label="Panels"
        tabs={tabs}
        side={side}
        {...props}
        value={value}
        onValueChange={setValue}
      >
        <DemoContent value={value} sightings={sightings} />
      </SheetWithTabs>
    </View>
  );
}

/** The sheet under the screen, its tabs over it. */
function DemoColumn({
  value: initialValue,
}: Pick<SheetWithTabsPanelsProps, "value">): ReactNode {
  const [value, setValue] = useState(initialValue);
  return (
    <View className="h-[460px] bg-lowered">
      <DemoScreen className="mx-xs mt-xs" />
      <SheetWithTabs
        aria-label="Panels under the screen"
        side="top"
        variant="label"
        tabs={<DemoTabs />}
        value={value}
        onValueChange={setValue}
      >
        <DemoContent value={value} sightings={<DemoSightings />} />
      </SheetWithTabs>
    </View>
  );
}

interface DemoNavigationTabsProps extends Pick<SheetTabProps, "activeAccent"> {
  /** Longer labels than a narrow sheet has room for. */
  long?: boolean;
  withoutIcons?: boolean;
  /** Counts on the three destinations. */
  withCounts?: boolean;
  /** Disables the last destination. */
  withDisabled?: boolean;
}

function DemoNavigationTabs({
  activeAccent,
  long = false,
  withoutIcons = false,
  withCounts = false,
  withDisabled = false,
}: DemoNavigationTabsProps): ReactNode {
  return (
    <>
      <SheetTab
        href="/sightings"
        label={long ? "Sightings of the season" : "Sightings"}
        icon={withoutIcons ? undefined : <BinocularsRegularIcon />}
        activeIcon={withoutIcons ? undefined : <BinocularsDuotoneIcon />}
        activeAccent={activeAccent}
        count={withCounts ? 3 : 0}
        countLabel={(count) => `${count} unread`}
      />
      <SheetTab
        href="/places"
        label={long ? "Places to count the birds from" : "Places"}
        icon={withoutIcons ? undefined : <MapPinRegularIcon />}
        activeIcon={withoutIcons ? undefined : <MapPinDuotoneIcon />}
        activeAccent={activeAccent}
        count={withCounts ? 12 : 0}
        countAccent="danger"
        countLabel={(count) => `${count} unread`}
      />
      <SheetTab
        href="/reports"
        label={long ? "Reports of the mornings" : "Reports"}
        icon={withoutIcons ? undefined : <ChartBarRegularIcon />}
        activeIcon={withoutIcons ? undefined : <ChartBarDuotoneIcon />}
        activeAccent={activeAccent}
        count={withCounts ? 1 : 0}
        countLabel={(count) => `${count} unread`}
        disabled={withDisabled}
      />
    </>
  );
}

interface DemoNavigationProps extends Partial<
  Omit<
    SheetWithTabsNavigationProps,
    "navigation" | "onValueChange" | "children"
  >
> {
  onNavigate?: (href: string) => void;
}

function DemoNavigation({
  value: initialValue = "/sightings",
  side = "top",
  variant = "label",
  tabs = <DemoNavigationTabs />,
  onNavigate,
  ...props
}: DemoNavigationProps): ReactNode {
  const [pathname, setPathname] = useState(initialValue);
  return (
    <View className="h-[300px] bg-lowered">
      <SheetWithTabs
        navigation
        aria-label="Main"
        side={side}
        variant={variant}
        tabs={tabs}
        {...props}
        value={pathname}
        onValueChange={(href) => {
          onNavigate?.(href);
          setPathname(href);
        }}
      >
        <DemoContent value={pathname.slice(1)} sightings={<DemoSightings />} />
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
  args: {
    "aria-label": "Panels",
    value: "places",
    side: "right",
    variant: "icon",
  },
  render: ({
    "aria-label": ariaLabel,
    value,
    side,
    variant,
    stretch,
    accent,
    disabled,
    className,
  }) => (
    <DemoRow
      aria-label={ariaLabel}
      value={value}
      side={side}
      variant={variant}
      stretch={stretch}
      accent={accent}
      disabled={disabled}
      className={className}
    />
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

      <Story.Section title="Side">
        <DemoRow value="places" side="left" />
        <DemoRow value="places" side="top" />
        <DemoRow value={null} side="left" />
      </Story.Section>

      <Story.Section title="Labels">
        <DemoRow value="places" variant="label" />
        <DemoRow value="places" variant="label" side="left" />
        <DemoRow value="places" variant="label" side="top" />
        <DemoRow value={null} variant="label" />
      </Story.Section>

      <Story.Section title="Under the screen">
        <DemoColumn value="places" />
        <DemoColumn value={null} />
      </Story.Section>

      <Story.Section title="Navigation">
        <DemoNavigation />
        <DemoNavigation tabs={<DemoNavigationTabs withoutIcons />} />
        <DemoNavigation variant="icon" />
        <DemoNavigation side="left" tabsClassName="w-[200px]" />
        <DemoNavigation value="/elsewhere" />
      </Story.Section>

      <Story.Section title="Counts">
        <DemoNavigation tabs={<DemoNavigationTabs withCounts withDisabled />} />
        <DemoNavigation
          side="left"
          tabs={<DemoNavigationTabs withCounts withDisabled />}
        />
        <DemoNavigation
          variant="icon"
          tabs={<DemoNavigationTabs withCounts withDisabled />}
        />
      </Story.Section>

      <Story.Section title="Accent">
        <DemoNavigation
          accent="brand"
          tabs={<DemoNavigationTabs withCounts />}
        />
        <DemoNavigation tabs={<DemoNavigationTabs activeAccent="success" />} />
      </Story.Section>

      <Story.Section title="All tabs disabled">
        <DemoNavigation disabled />
      </Story.Section>

      <Story.Section title="Stretch">
        <DemoNavigation stretch />
        <DemoNavigation stretch variant="icon" />
      </Story.Section>

      <Story.Section title="Labels longer than their frame">
        <View className="w-[320px] gap-m">
          <DemoNavigation tabs={<DemoNavigationTabs long />} />
          <DemoNavigation tabs={<DemoNavigationTabs long withCounts />} />
        </View>
        <DemoNavigation side="left" tabs={<DemoNavigationTabs long />} />
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <DemoRow value="places" />
          <DemoNavigation tabs={<DemoNavigationTabs withCounts />} />
          <DemoNavigation
            variant="icon"
            tabs={<DemoNavigationTabs withCounts />}
          />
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

    await step("at rest, a tab is tucked behind the sheet", async () => {
      const bodyOf = (tab: HTMLElement): DOMRect =>
        tab.firstElementChild!.getBoundingClientRect();
      const tab = places.getBoundingClientRect();
      await expect(bodyOf(places).right).toBe(tab.right - 7);
      await expect(bodyOf(places).left).toBeLessThan(tab.left);
      // Under the shown one, for the sheet to cover it whole.
      await expect(bodyOf(sightings).right).toBe(
        sightings.getBoundingClientRect().right - 2,
      );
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

/** The outline of the shown tab: it holds the only ground at full opacity. */
function shownShape(strip: HTMLElement): HTMLElement {
  const shape = strip.parentElement?.querySelector<HTMLElement>(
    ':scope > [aria-hidden="true"] .opacity-100:not(:has(svg))',
  );
  if (!shape) throw new Error("expected a tab joined to the sheet");
  return shape;
}

const navigateSpy = fn();

export const NavigationTestsSheetWithTabsStory: ThisStory = {
  name: "SheetWithTabs Navigation Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Destinations">
        <DemoNavigation
          tabs={<DemoNavigationTabs withCounts withDisabled />}
          onNavigate={navigateSpy}
        />
      </Story.Section>
      <Story.Section title="Own press">
        <DemoNavigation
          aria-label="Own press"
          tabs={
            <SheetTab
              href="/places"
              label="Places"
              onPress={(event) => {
                event.preventDefault();
                navigateSpy("own press");
              }}
            />
          }
        />
      </Story.Section>
      <Story.Section title="Narrow">
        <View className="w-[320px]">
          <DemoNavigation
            aria-label="Narrow"
            tabs={<DemoNavigationTabs long />}
          />
        </View>
      </Story.Section>
      <Story.Section title="Stretch">
        <DemoNavigation stretch aria-label="Stretch" />
      </Story.Section>
      <Story.Section title="Under the screen">
        <DemoColumn value="sightings" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    navigateSpy.mockClear();
    const canvas = within(canvasElement);
    const strip = canvas.getByRole("navigation", { name: "Main" });
    const main = within(strip);
    const sightings = main.getByRole("link", { name: "Sightings, 3 unread" });
    const places = main.getByRole("link", { name: "Places, 12 unread" });
    const reports = main.getByRole("link", { name: "Reports, 1 unread" });

    await step("the destinations are links, one current", async () => {
      await expect(sightings.tagName).toBe("A");
      await expect(sightings).toHaveAttribute("href", "/sightings");
      await expect(sightings).toHaveAttribute("aria-current", "page");
      await expect(places).not.toHaveAttribute("aria-current");
      await expect(sightings).not.toHaveAttribute("aria-expanded");
      for (const tab of [sightings, places, reports]) {
        await expect(tab.getBoundingClientRect().height).toBe(44);
      }
    });

    await step("the shape has the size of the shown tab", async () => {
      await expect(shownShape(strip).getBoundingClientRect()).toEqual(
        sightings.getBoundingClientRect(),
      );
      await userEvent.click(places);
      await expect(navigateSpy).toHaveBeenLastCalledWith("/places");
      await expect(places).toHaveAttribute("aria-current", "page");
      await expect(canvas.getByText("Salt lagoons")).toBeVisible();
      finishAnimations();
      await expect(shownShape(strip).getBoundingClientRect()).toEqual(
        places.getBoundingClientRect(),
      );
    });

    await step("the current one never folds the sheet", async () => {
      await userEvent.click(places);
      await expect(navigateSpy).toHaveBeenCalledTimes(1);
      await expect(canvas.getByText("Salt lagoons")).toBeVisible();
    });

    await step("a disabled one cannot be followed", async () => {
      await expect(reports).toHaveAttribute("aria-disabled", "true");
      await expect(reports).not.toHaveAttribute("href");
    });

    await step("a tab may navigate by itself", async () => {
      await userEvent.click(
        within(canvas.getByRole("navigation", { name: "Own press" })).getByRole(
          "link",
          { name: "Places" },
        ),
      );
      await expect(navigateSpy).toHaveBeenLastCalledWith("own press");
    });

    await step("long labels are cut inside the sheet", async () => {
      const narrow = canvas.getByRole("navigation", { name: "Narrow" });
      const right = narrow.getBoundingClientRect().right;
      const tabs = within(narrow).getAllByRole("link");
      await expect(tabs).toHaveLength(3);
      for (const tab of tabs) {
        const box = tab.getBoundingClientRect();
        await expect(box.right).toBeLessThanOrEqual(right);
        await expect(box.width).toBeGreaterThanOrEqual(44);
      }
      await expect(shownShape(narrow).getBoundingClientRect()).toEqual(
        tabs[0]!.getBoundingClientRect(),
      );
    });

    await step("stretched, the tabs share the width", async () => {
      const stretched = canvas.getByRole("navigation", { name: "Stretch" });
      const tabs = within(stretched).getAllByRole("link");
      // What is left at each end is the round corner and the curve of a tab.
      await expect(tabs.at(-1)!.getBoundingClientRect().right).toBe(
        stretched.getBoundingClientRect().right - 28,
      );
    });

    await step("the tabs come before the content they are over", async () => {
      const group = within(
        canvas.getByRole("group", { name: "Panels under the screen" }),
      );
      const last = group.getByRole("button", { name: "Reports" });
      const region = canvas.getByRole("region", { name: "Sightings" });
      await expect(last.compareDocumentPosition(region)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    await step("under the screen, it folds to its row of tabs", async () => {
      const group = canvas.getByRole("group", {
        name: "Panels under the screen",
      });
      const tab = within(group).getByRole("button", { name: "Sightings" });
      await userEvent.click(tab);
      await expect(tab).toHaveAttribute("aria-expanded", "false");
      // 44px of tabs in 8px of padding.
      await expect(
        group.parentElement!.parentElement!.getBoundingClientRect().height,
      ).toBe(60);
    });
  },
};
