import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ChartBarDuotoneIcon,
  ChartBarRegularIcon,
} from "alouette-icons/phosphor-icons/ChartBar";
import {
  GearDuotoneIcon,
  GearRegularIcon,
} from "alouette-icons/phosphor-icons/Gear";
import {
  HouseDuotoneIcon,
  HouseRegularIcon,
} from "alouette-icons/phosphor-icons/House";
import { type ReactNode, useState } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { SheetWithTabs } from "../layout/SheetWithTabs";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import type {
  SegmentedOrientation,
  SegmentedVariant,
} from "../selection/SelectionContext";
import { Story } from "../story-components/Story";
import {
  countWarnings,
  expectedWarnings,
  silenceConsoleWarnings,
} from "../story-components/consoleWarnings";
import { finishAnimations } from "../story-components/finishAnimations";
import { NavBar } from "./NavBar";
import { NavBarItem, type NavBarItemProps } from "./NavBarItem";

type ThisStory = StoryObj<typeof NavBar>;

export default {
  title: "alouette/Navigation/NavBar",
  component: NavBar,
  parameters: {
    componentSubtitle:
      "Segmented navigation between destinations. NavBar holds the current value; NavBarItem children match it against their href and mark themselves aria-current.",
  },
  argTypes: {
    disabled: { control: "boolean" },
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
    },
    variant: { control: "inline-radio", options: ["segmented", "icon"] },
    accent: {
      control: "select",
      options: [undefined, "brand", "danger", "info", "success", "warning"],
    },
  },
} satisfies Meta<typeof NavBar>;

export const PreviewNavBarStory: ThisStory = {
  name: "NavBar Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <NavBar aria-label="Main" defaultValue="/home" {...args}>
      <NavBarItem
        href="/home"
        label="Home"
        icon={<HouseRegularIcon />}
        activeIcon={<HouseDuotoneIcon />}
      />
      <NavBarItem
        href="/reports"
        label="Business Reports"
        icon={<ChartBarRegularIcon />}
        activeIcon={<ChartBarDuotoneIcon />}
      />
      <NavBarItem
        href="/settings"
        label="Settings"
        icon={<GearRegularIcon />}
        activeIcon={<GearDuotoneIcon />}
      />
    </NavBar>
  ),
};

function VerticalNavBar({
  accent,
  className,
}: {
  accent?: Accent;
  className?: string;
}): ReactNode {
  return (
    <NavBar
      aria-label="Sidebar"
      accent={accent}
      className={className}
      defaultValue="/home"
      orientation="vertical"
    >
      <NavBarItem
        href="/home"
        label="Home"
        icon={<HouseRegularIcon />}
        activeIcon={<HouseDuotoneIcon />}
      />
      <NavBarItem
        href="/reports"
        label="Business Reports"
        icon={<ChartBarRegularIcon />}
        activeIcon={<ChartBarDuotoneIcon />}
      />
      <NavBarItem
        disabled
        href="/settings"
        label="Settings"
        icon={<GearRegularIcon />}
        activeIcon={<GearDuotoneIcon />}
      />
    </NavBar>
  );
}

interface DestinationsNavBarProps {
  label: string;
  accent?: Accent;
  activeAccent?: NavBarItemProps["activeAccent"];
  /** Renders `icon` alone, so the glyph keeps one weight throughout. */
  withoutActiveIcon?: boolean;
}

function DestinationsNavBar({
  label,
  accent,
  activeAccent,
  withoutActiveIcon,
}: DestinationsNavBarProps): ReactNode {
  return (
    <NavBar aria-label={label} accent={accent} defaultValue="/home">
      <NavBarItem
        href="/home"
        label="Home"
        icon={<HouseRegularIcon />}
        activeIcon={withoutActiveIcon ? undefined : <HouseDuotoneIcon />}
        activeAccent={activeAccent}
      />
      <NavBarItem
        href="/reports"
        label="Business Reports"
        icon={<ChartBarRegularIcon />}
        activeIcon={withoutActiveIcon ? undefined : <ChartBarDuotoneIcon />}
        activeAccent={activeAccent}
      />
      <NavBarItem
        disabled
        href="/settings"
        label="Settings"
        icon={<GearRegularIcon />}
        activeIcon={withoutActiveIcon ? undefined : <GearDuotoneIcon />}
        activeAccent={activeAccent}
      />
    </NavBar>
  );
}

function NavBarVariant({ accent }: { accent?: Accent }): ReactNode {
  return (
    <Story.SubSection withSurface title={accent ?? "Default"}>
      <DestinationsNavBar accent={accent} label="With icons" />
      <NavBar aria-label="Labels only" accent={accent} defaultValue="/home">
        <NavBarItem href="/home" label="Home" />
        <NavBarItem href="/reports" label="Business Reports" />
      </NavBar>
      <NavBar
        disabled
        aria-label="Disabled"
        accent={accent}
        defaultValue="/home"
      >
        <NavBarItem href="/home" label="Home" />
        <NavBarItem href="/reports" label="Business Reports" />
      </NavBar>
      <VerticalNavBar accent={accent} />
      <VerticalNavBar accent={accent} className="w-[220px]" />
      <DestinationsNavBar activeAccent={accent} label="Active accent" />
    </Story.SubSection>
  );
}

function IconNavBar({
  accent,
  orientation,
}: {
  accent?: Accent;
  orientation?: SegmentedOrientation;
}): ReactNode {
  return (
    <NavBar
      variant="icon"
      accent={accent}
      aria-label={orientation === "vertical" ? "Icon rail" : "Icon row"}
      defaultValue="/home"
      orientation={orientation}
    >
      <NavBarItem
        href="/home"
        label="Home"
        icon={<HouseRegularIcon />}
        activeIcon={<HouseDuotoneIcon />}
      />
      <NavBarItem
        href="/reports"
        label="Business Reports"
        icon={<ChartBarRegularIcon />}
        activeIcon={<ChartBarDuotoneIcon />}
      />
      <NavBarItem
        disabled
        href="/settings"
        label="Settings"
        icon={<GearRegularIcon />}
        activeIcon={<GearDuotoneIcon />}
      />
    </NavBar>
  );
}

interface CountNavBarProps {
  label: string;
  variant?: SegmentedVariant;
  orientation?: SegmentedOrientation;
}

/** Counts on the current, an idle and a disabled destination. */
function CountNavBar({
  label,
  variant,
  orientation,
}: CountNavBarProps): ReactNode {
  return (
    <NavBar
      aria-label={label}
      defaultValue="/home"
      variant={variant}
      orientation={orientation}
    >
      <NavBarItem
        href="/home"
        label="Home"
        count={3}
        countLabel={(count) => `${count} unread`}
        icon={<HouseRegularIcon />}
        activeIcon={<HouseDuotoneIcon />}
      />
      <NavBarItem
        href="/reports"
        label="Business Reports"
        count={12}
        countAccent="danger"
        countLabel={(count) => `${count} unread`}
        icon={<ChartBarRegularIcon />}
        activeIcon={<ChartBarDuotoneIcon />}
      />
      <NavBarItem
        disabled
        href="/settings"
        label="Settings"
        count={1}
        countLabel={(count) => `${count} unread`}
        icon={<GearRegularIcon />}
        activeIcon={<GearDuotoneIcon />}
      />
    </NavBar>
  );
}

export const VariantsNavBarStory: ThisStory = {
  name: "NavBar Variants",
  render: () => (
    <Story>
      <Story.Section title="Variants">
        <Text className="text-sm text-muted">
          Each accent is shown on the bar itself, then — in the last row — on
          the glyph alone: no accent on the group, `activeAccent` on the items.
        </Text>
        <NavBarVariant />
        <NavBarVariant accent="brand" />
        <NavBarVariant accent="danger" />
        <NavBarVariant accent="success" />
      </Story.Section>

      <Story.Section title="Stretch">
        <Text className="text-sm text-muted">
          Fills the width it is given, the destinations sharing it equally —
          what a stacked AppHeader hands its navigation.
        </Text>
        <NavBar stretch aria-label="Stretch" defaultValue="/home">
          <NavBarItem
            href="/home"
            label="Home"
            icon={<HouseRegularIcon />}
            activeIcon={<HouseDuotoneIcon />}
          />
          <NavBarItem
            href="/reports"
            label="Business Reports"
            icon={<ChartBarRegularIcon />}
            activeIcon={<ChartBarDuotoneIcon />}
          />
          <NavBarItem
            href="/settings"
            label="Settings"
            icon={<GearRegularIcon />}
            activeIcon={<GearDuotoneIcon />}
          />
        </NavBar>
      </Story.Section>

      <Story.Section title="Icon">
        <Text className="text-sm text-muted">
          Square icon-only chips in a pill bar; the label stays the accessible
          name.
        </Text>
        <Story.SubSection withSurface title="Default">
          <IconNavBar />
          <IconNavBar orientation="vertical" />
        </Story.SubSection>
        <Story.SubSection withSurface title="brand">
          <IconNavBar accent="brand" />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Without activeIcon">
        <Text className="text-sm text-muted">
          The duotone twin is optional. Drop `activeIcon` and the glyph keeps
          one weight throughout, the chip carrying the whole affordance.
        </Text>
        <DestinationsNavBar withoutActiveIcon label="Single weight" />
      </Story.Section>

      <Story.Section withSurface title="Count">
        <Text className="text-sm text-muted">
          A pill after the label, a dot on an icon-only chip. The count is
          spoken in the item's name and hidden at 0.
        </Text>
        <CountNavBar label="Counts" />
        <CountNavBar label="Count rail" orientation="vertical" />
        <CountNavBar label="Count icons" variant="icon" />
        <CountNavBar
          label="Count icon rail"
          variant="icon"
          orientation="vertical"
        />
        <DensityScope density="compact">
          <CountNavBar label="Compact counts" />
          <CountNavBar label="Compact count icons" variant="icon" />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

function NavBarRouterDemo(): ReactNode {
  const [route, setRoute] = useState("/home");
  const [lastGroupChange, setLastGroupChange] = useState("none");

  return (
    <View className="gap-m items-start">
      <NavBar
        aria-label="Router"
        value={route}
        onValueChange={(next) => {
          setLastGroupChange(next);
          setRoute(next);
        }}
      >
        <NavBarItem
          href="/home"
          label="Home"
          icon={<HouseRegularIcon />}
          activeIcon={<HouseDuotoneIcon />}
        />
        <NavBarItem
          href="/reports"
          label="Business Reports"
          icon={<ChartBarRegularIcon />}
          activeIcon={<ChartBarDuotoneIcon />}
        />
        <NavBarItem
          href="/settings"
          label="Settings"
          icon={<GearRegularIcon />}
          activeIcon={<GearDuotoneIcon />}
          onPress={(event) => {
            event.preventDefault();
            setRoute("/settings");
          }}
        />
      </NavBar>
      <Text>{`route: ${route}`}</Text>
      <Text>{`group change: ${lastGroupChange}`}</Text>
    </View>
  );
}

export const TestsNavBarStory: ThisStory = {
  name: "NavBar Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <NavBar aria-label="Uncontrolled" defaultValue="/home">
          <NavBarItem
            href="/home"
            label="Home"
            icon={<HouseRegularIcon />}
            activeIcon={<HouseDuotoneIcon />}
          />
          <NavBarItem href="/reports" label="Business Reports" />
          <NavBarItem disabled href="/settings" label="Settings" />
        </NavBar>
        <NavBar
          aria-label="Vertical"
          defaultValue="/home"
          orientation="vertical"
        >
          <NavBarItem
            href="/home"
            label="Home"
            icon={<HouseRegularIcon />}
            activeIcon={<HouseDuotoneIcon />}
          />
          <NavBarItem href="/reports" label="Business Reports" />
          <NavBarItem href="/settings" label="A much longer destination" />
        </NavBar>
      </Story.Section>
      <Story.Section title="Controlled">
        <NavBarRouterDemo />
      </Story.Section>
      <Story.Section title="Stretched">
        <View className="w-[600px]">
          <NavBar stretch aria-label="Stretched" defaultValue="/home">
            <NavBarItem href="/home" label="Home" />
            <NavBarItem href="/reports" label="Business Reports" />
            <NavBarItem href="/settings" label="Settings" />
          </NavBar>
        </View>
        <View className="w-[320px]">
          <NavBar stretch aria-label="Stretched narrow" defaultValue="/home">
            <NavBarItem href="/home" label="Home" icon={<HouseRegularIcon />} />
            <NavBarItem
              href="/reports"
              label="Business Reports"
              icon={<ChartBarRegularIcon />}
            />
            <NavBarItem
              href="/settings"
              label="Settings"
              icon={<GearRegularIcon />}
            />
            <NavBarItem
              href="/notifications"
              label="Notifications"
              icon={<GearRegularIcon />}
            />
          </NavBar>
        </View>
      </Story.Section>
      <Story.Section title="Icon">
        <IconNavBar />
        <IconNavBar orientation="vertical" />
      </Story.Section>
      <Story.Section title="Active icon">
        <DestinationsNavBar label="Active icon" />
        <DestinationsNavBar activeAccent="danger" label="Active accent" />
        <DestinationsNavBar withoutActiveIcon label="Single weight" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const nav = canvas.getByRole("navigation", { name: "Uncontrolled" });
    const navCanvas = within(nav);
    const home = navCanvas.getByRole("link", { name: "Home" });
    const reports = navCanvas.getByRole("link", { name: "Business Reports" });
    const settings = navCanvas.getByRole("link", { name: "Settings" });

    await expect(home).toHaveAttribute("aria-current", "page");
    await expect(reports).not.toHaveAttribute("aria-current");
    await expect(settings).toHaveAttribute("aria-disabled", "true");

    await expect(home.tagName).toBe("A");
    await expect(home).toHaveAttribute("href", "/home");
    // A disabled item drops its href so the browser cannot follow it.
    await expect(settings).not.toHaveAttribute("href");

    await expect(nav.getBoundingClientRect().height).toBe(44);
    for (const item of [home, reports, settings]) {
      await expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        44,
      );
    }

    reports.click();

    await waitFor(() =>
      expect(reports).toHaveAttribute("aria-current", "page"),
    );
    await expect(home).not.toHaveAttribute("aria-current");

    settings.click();
    await expect(settings).not.toHaveAttribute("aria-current");
    await expect(reports).toHaveAttribute("aria-current", "page");

    const router = within(canvas.getByRole("navigation", { name: "Router" }));

    router.getByRole("link", { name: "Settings" }).click();

    await waitFor(() =>
      expect(canvas.getByText("route: /settings")).toBeTruthy(),
    );
    await expect(canvas.getByText("group change: none")).toBeTruthy();

    router.getByRole("link", { name: "Business Reports" }).click();

    await waitFor(() =>
      expect(canvas.getByText("group change: /reports")).toBeTruthy(),
    );

    const vertical = canvas.getByRole("navigation", { name: "Vertical" });
    const verticalItems = within(vertical).getAllByRole("link");
    const [first, second, longest] = verticalItems;
    if (!first || !second || !longest) {
      throw new Error("expected three vertical items");
    }

    const verticalBox = vertical.getBoundingClientRect();
    // Stacked: every item keeps the 44px tap target, so the bar is at least as
    // tall as the three of them, and each item starts below the previous one.
    await expect(verticalBox.height).toBeGreaterThanOrEqual(3 * 44);
    for (const item of verticalItems) {
      await expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        44,
      );
    }
    await expect(second.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      first.getBoundingClientRect().bottom,
    );
    // Items span the bar's width instead of shrinking to their own label, so
    // the shortest and the longest measure the same.
    await expect(first.getBoundingClientRect().width).toBe(
      longest.getBoundingClientRect().width,
    );
    await expect(first.getBoundingClientRect().width).toBeLessThan(
      verticalBox.width,
    );

    const stretched = canvas.getByRole("navigation", { name: "Stretched" });
    const stretchedBox = stretched.getBoundingClientRect();
    // The bar takes the width its container gives it instead of hugging its
    // destinations, and they grow to fill it — the last one ends at the bar's
    // padding rather than leaving the spare width empty.
    await expect(stretchedBox.width).toBe(600);
    await expect(stretchedBox.height).toBe(44);
    const stretchedItems = within(stretched).getAllByRole("link");
    const lastStretched = stretchedItems.at(-1);
    if (!lastStretched) {
      throw new Error("expected stretched items");
    }
    await expect(lastStretched.getBoundingClientRect().right).toBeGreaterThan(
      stretchedBox.right - 16,
    );

    // Narrower than its labels (a phone): every destination stays inside the
    // bar, the longer labels truncating.
    const narrow = canvas.getByRole("navigation", { name: "Stretched narrow" });
    const narrowBox = narrow.getBoundingClientRect();
    await expect(narrowBox.width).toBe(320);
    await expect(narrowBox.height).toBe(44);
    for (const item of within(narrow).getAllByRole("link")) {
      await expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(
        narrowBox.right,
      );
    }

    const iconRow = canvas.getByRole("navigation", { name: "Icon row" });
    const iconRowCanvas = within(iconRow);
    const iconHome = iconRowCanvas.getByRole("link", { name: "Home" });
    const iconReports = iconRowCanvas.getByRole("link", {
      name: "Business Reports",
    });
    const iconSettings = iconRowCanvas.getByRole("link", { name: "Settings" });

    // The label names the item without being rendered, and the square chip
    // still sits in a 44x44 tap target.
    await expect(iconRowCanvas.queryByText("Business Reports")).toBeNull();
    await expect(iconRow.getBoundingClientRect().height).toBe(44);
    for (const item of [iconHome, iconReports, iconSettings]) {
      const rect = item.getBoundingClientRect();
      await expect(rect.height).toBeGreaterThanOrEqual(44);
      await expect(rect.width).toBeGreaterThanOrEqual(44);
    }

    await expect(iconHome).toHaveAttribute("aria-current", "page");
    await expect(iconHome).toHaveAttribute("href", "/home");
    await expect(iconSettings).not.toHaveAttribute("href");

    iconReports.click();

    await waitFor(() =>
      expect(iconReports).toHaveAttribute("aria-current", "page"),
    );
    await expect(iconHome).not.toHaveAttribute("aria-current");

    // Stacked icons: the chips stay square, so the rail is as narrow as one
    // item however long the labels behind them are.
    const iconRail = canvas.getByRole("navigation", { name: "Icon rail" });
    const iconRailItems = within(iconRail).getAllByRole("link");
    const [firstRail, secondRail] = iconRailItems;
    if (!firstRail || !secondRail) {
      throw new Error("expected rail items");
    }
    await expect(
      iconRail.getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(3 * 44);
    for (const item of iconRailItems) {
      const rect = item.getBoundingClientRect();
      await expect(rect.height).toBeGreaterThanOrEqual(44);
      await expect(rect.width).toBeGreaterThanOrEqual(44);
    }
    await expect(secondRail.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      firstRail.getBoundingClientRect().bottom,
    );

    const activeIconBar = canvas.getByRole("navigation", {
      name: "Active icon",
    });
    const activeIconCanvas = within(activeIconBar);
    const activeHome = activeIconCanvas.getByRole("link", { name: "Home" });
    const activeReports = activeIconCanvas.getByRole("link", {
      name: "Business Reports",
    });
    const activeSettings = activeIconCanvas.getByRole("link", {
      name: "Settings",
    });

    const glyphs = (item: Element): [SVGSVGElement, SVGSVGElement] => {
      const [rest, active] = item.querySelectorAll("svg");
      if (!rest || !active) throw new Error("expected two glyphs on the item");
      return [rest, active];
    };

    // Each glyph sits in its own layer, the two cross-fading on opacity.
    const iconLayers = (item: Element): [Element, Element] => {
      const [restLayer, activeLayer] = glyphs(item).map(
        (svg) => svg.parentElement,
      );
      if (!restLayer || !activeLayer) {
        throw new Error("expected a layer around each glyph");
      }
      return [restLayer, activeLayer];
    };

    const [homeRest, homeActive] = iconLayers(activeHome);
    // The current destination shows the active glyph permanently. Duotone is
    // identifiable by its backing path.
    await expect(getComputedStyle(homeRest).opacity).toBe("0");
    await expect(getComputedStyle(homeActive).opacity).toBe("1");
    await expect(homeRest.querySelector('path[opacity="0.2"]')).toBeNull();
    await expect(
      homeActive.querySelector('path[opacity="0.2"]'),
    ).not.toBeNull();

    const [reportsRest, reportsActive] = iconLayers(activeReports);
    await expect(getComputedStyle(reportsRest).opacity).toBe("1");
    await expect(getComputedStyle(reportsActive).opacity).toBe("0");
    // The swap is a CSS `:hover` / `:focus` / `:active` on the item's `group`.
    // Focus is the one of the three a test can actually trigger, so it stands
    // for the rule set; hover and press are asserted as classes, the way
    // AppHeader asserts its soft fill.
    activeReports.focus();
    await waitFor(async () => {
      await expect(getComputedStyle(reportsActive).opacity).toBe("1");
      await expect(getComputedStyle(reportsRest).opacity).toBe("0");
    });
    activeReports.blur();
    await waitFor(() =>
      expect(getComputedStyle(reportsActive).opacity).toBe("0"),
    );

    await expect(reportsActive).toHaveClass("group-hover:opacity-100");
    await expect(reportsActive).toHaveClass("group-active:opacity-100");
    await expect(reportsRest).toHaveClass("group-hover:opacity-0");

    // A disabled item gives no affordance: one glyph, no layers to cross-fade.
    await expect(activeSettings.querySelectorAll("svg")).toHaveLength(1);

    // `activeIcon` is opt-in: an item without one renders a bare Icon, so the
    // wrapper and the second layer are absent rather than merely transparent.
    const singleWeightBar = canvas.getByRole("navigation", {
      name: "Single weight",
    });
    const singleWeightHome = within(singleWeightBar).getByRole("link", {
      name: "Home",
    });
    await expect(singleWeightHome.querySelectorAll("svg")).toHaveLength(1);

    // `activeAccent` re-themes the swapped-in glyph only. It has to reach the
    // icon through `text-accent`: the resting tints are grayscale-only tokens
    // an accent theme never redeclares, so scoping alone would be inert.
    const accentBar = canvas.getByRole("navigation", { name: "Active accent" });
    const accentHome = within(accentBar).getByRole("link", { name: "Home" });
    const [accentRest, accentActive] = glyphs(accentHome);

    await expect(accentActive.getAttribute("class")).toContain("text-accent");
    await expect(
      accentActive.closest<HTMLElement>("[data-theme]")?.dataset.theme,
    ).toMatch(/_danger$/);
    await expect(getComputedStyle(accentActive).color).not.toBe(
      getComputedStyle(accentRest).color,
    );

    // Without it the two layers share the item's own color, so the swap reads
    // as a weight change alone.
    const [plainRest, plainActive] = glyphs(activeHome);
    await expect(getComputedStyle(plainActive).color).toBe(
      getComputedStyle(plainRest).color,
    );

    // The extra layers are absolutely stacked, so the bar keeps its geometry.
    await expect(activeIconBar.getBoundingClientRect().height).toBe(44);

    // The focus ring is drawn on the visible chip, not on the pressable: the
    // pressable fills the bar's content box and the bar clips, so an outline
    // there would be cut away. Ring box (offset + width) stays inside the bar.
    home.focus();
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await expect(document.activeElement).toBe(home);

    const chip = home.firstElementChild;
    if (!chip) throw new Error("expected a chip inside the item");
    const chipStyle = getComputedStyle(chip);
    await expect(chipStyle.outlineWidth).toBe("2px");
    // Zero-width, not `outline-style: none`: react-native-css drops that style,
    // so the browser's own focus ring is overridden rather than removed.
    await expect(getComputedStyle(home).outlineWidth).toBe("0px");

    const ring =
      Number.parseFloat(chipStyle.outlineOffset) +
      Number.parseFloat(chipStyle.outlineWidth);
    const chipBox = chip.getBoundingClientRect();
    const navBox = nav.getBoundingClientRect();
    await expect(chipBox.top - ring).toBeGreaterThanOrEqual(navBox.top);
    await expect(chipBox.bottom + ring).toBeLessThanOrEqual(navBox.bottom);
    await expect(chipBox.left - ring).toBeGreaterThanOrEqual(navBox.left);
    await expect(chipBox.right + ring).toBeLessThanOrEqual(navBox.right);
  },
};

function LiveCountNavBar(): ReactNode {
  const [count, setCount] = useState(0);

  return (
    <View className="gap-m items-start">
      <NavBar aria-label="Live count" defaultValue="/inbox">
        <NavBarItem
          href="/inbox"
          label="Inbox"
          count={count}
          countLabel={(value) => `${value} unread`}
        />
        <NavBarItem href="/archive" label="Archive" count={count} />
      </NavBar>
      <NavBar
        aria-label="Live count icons"
        variant="icon"
        defaultValue="/inbox"
      >
        <NavBarItem
          href="/inbox"
          label="Inbox"
          count={count}
          icon={<HouseRegularIcon />}
        />
      </NavBar>
      <NavBar disabled aria-label="Disabled counts" defaultValue="/inbox">
        <NavBarItem href="/inbox" label="Inbox" count={2} />
      </NavBar>
      <View className="flex-row gap-s">
        <Button
          text="Receive 3"
          onPress={() => {
            setCount(3);
          }}
        />
        <Button
          text="Receive 1 more"
          onPress={() => {
            setCount((current) => current + 1);
          }}
        />
        <Button
          text="Read all"
          onPress={() => {
            setCount(0);
          }}
        />
      </View>
    </View>
  );
}

/** The hidden decorations of an item; exactly one when it shows a count. */
function hiddenDecorations(item: Element): HTMLElement[] {
  return [...item.querySelectorAll<HTMLElement>('div[aria-hidden="true"]')];
}

/** The pill around a count's digits: the hidden element, not the text. */
function countPill(item: HTMLElement, digits: string): HTMLElement {
  const pill = within(item)
    .getByText(digits)
    .closest<HTMLElement>('[aria-hidden="true"]');
  if (!pill) throw new Error("expected the count pill to be hidden");
  return pill;
}

async function expectInside(inner: Element, outer: Element): Promise<void> {
  const innerBox = inner.getBoundingClientRect();
  const outerBox = outer.getBoundingClientRect();
  await expect(innerBox.top).toBeGreaterThanOrEqual(outerBox.top);
  await expect(innerBox.right).toBeLessThanOrEqual(outerBox.right);
  await expect(innerBox.bottom).toBeLessThanOrEqual(outerBox.bottom);
  await expect(innerBox.left).toBeGreaterThanOrEqual(outerBox.left);
}

async function expectDigitsCentered(pill: HTMLElement): Promise<void> {
  const digits = pill.firstElementChild;
  if (!digits) throw new Error("expected digits inside the pill");
  const pillBox = pill.getBoundingClientRect();
  const digitsBox = digits.getBoundingClientRect();
  await expect(digitsBox.height).toBeLessThan(10);
  await expect(
    Math.abs(
      digitsBox.top + digitsBox.height / 2 - (pillBox.top + pillBox.height / 2),
    ),
  ).toBeLessThanOrEqual(0.5);
}

export const CountTestsNavBarStory: ThisStory = {
  name: "NavBar Count Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Live count">
        <LiveCountNavBar />
      </Story.Section>
      <Story.Section title="Labeled">
        <CountNavBar label="Counts" />
      </Story.Section>
      <Story.Section title="Compact">
        <DensityScope density="compact">
          <CountNavBar label="Compact counts" />
          <CountNavBar label="Compact count icons" variant="icon" />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const live = canvas.getByRole("navigation", { name: "Live count" });
    const liveCanvas = within(live);
    const inbox = liveCanvas.getByRole("link", { name: "Inbox" });
    const archive = liveCanvas.getByRole("link", { name: "Archive" });
    const liveIcons = within(
      canvas.getByRole("navigation", { name: "Live count icons" }),
    );
    const iconInbox = liveIcons.getByRole("link", { name: "Inbox" });

    // 0 renders nothing and leaves the name alone.
    await expect(liveCanvas.queryByText("3")).toBeNull();
    await expect(hiddenDecorations(iconInbox)).toHaveLength(0);
    await expect(inbox).toHaveAttribute("aria-current", "page");
    await expect(inbox).toHaveAttribute("href", "/inbox");

    await userEvent.click(canvas.getByRole("button", { name: "Receive 3" }));

    // The same link, renamed once, with the pill hidden from assistive tech so
    // the count is not announced a second time from the content.
    await waitFor(() =>
      expect(liveCanvas.getByRole("link", { name: "Inbox, 3 unread" })).toBe(
        inbox,
      ),
    );
    // Without `countLabel`, the bare number.
    await expect(liveCanvas.getByRole("link", { name: "Archive, 3" })).toBe(
      archive,
    );
    await expect(liveIcons.getByRole("link", { name: "Inbox, 3" })).toBe(
      iconInbox,
    );
    await expect(hiddenDecorations(iconInbox)).toHaveLength(1);

    const pill = countPill(inbox, "3");
    await expect(getComputedStyle(pill).animationName).toBe("zoom-in");
    finishAnimations();
    await expect(within(inbox).getByText("Inbox")).toBeVisible();
    await expect(inbox).toHaveAttribute("aria-current", "page");
    await expect(inbox).toHaveAttribute("href", "/inbox");
    // No focus target of its own: the link stays the only one.
    await expect(
      inbox.querySelectorAll("a, button, input, [tabindex]"),
    ).toHaveLength(0);
    await expect(live.getBoundingClientRect().height).toBe(44);
    const chip = inbox.firstElementChild;
    if (!chip) throw new Error("expected a chip inside the item");
    await expectInside(pill, chip);
    await expect(pill.getBoundingClientRect().height).toBe(22);
    // The glyphs, not a line box, sit in the middle of the pill.
    await expectDigitsCentered(pill);

    // Another count in the pill already there: only the digits move.
    await userEvent.click(
      canvas.getByRole("button", { name: "Receive 1 more" }),
    );
    await expect(countPill(inbox, "4")).toBe(pill);
    await expect(
      getComputedStyle(within(inbox).getByText("4")).animationName,
    ).toBe("count-up");

    await userEvent.click(canvas.getByRole("button", { name: "Read all" }));

    // The name drops the count at once, while the pill leaves.
    await waitFor(() =>
      expect(liveCanvas.getByRole("link", { name: "Inbox" })).toBe(inbox),
    );
    await waitFor(() => expect(within(inbox).queryByText("4")).toBeNull());
    // The dot leaves on its own timer.
    await waitFor(() => expect(hiddenDecorations(iconInbox)).toHaveLength(0));

    // A disabled group keeps the count in the name and drops the href.
    const groupDisabled = within(
      canvas.getByRole("navigation", { name: "Disabled counts" }),
    ).getByRole("link", { name: "Inbox, 2" });
    await expect(groupDisabled).toHaveAttribute("aria-disabled", "true");
    await expect(groupDisabled).not.toHaveAttribute("href");

    // Labeled bar: each count joins its item's name, a disabled item keeps
    // its count while dropping its href, and turns it gray.
    const labeled = within(canvas.getByRole("navigation", { name: "Counts" }));
    const home = labeled.getByRole("link", { name: "Home, 3 unread" });
    const reports = labeled.getByRole("link", {
      name: "Business Reports, 12 unread",
    });
    const settings = labeled.getByRole("link", { name: "Settings, 1 unread" });
    await expect(home).toHaveAttribute("aria-current", "page");
    await expect(home).toHaveAttribute("href", "/home");
    await expect(settings).toHaveAttribute("aria-disabled", "true");
    await expect(settings).not.toHaveAttribute("href");
    await expect(
      getComputedStyle(countPill(settings, "1")).backgroundColor,
    ).not.toBe(getComputedStyle(countPill(home, "3")).backgroundColor);
    await userEvent.click(reports);
    await waitFor(() =>
      expect(reports).toHaveAttribute("aria-current", "page"),
    );
    await expect(home).not.toHaveAttribute("aria-current");

    // Compact: the pill still fits the shorter chip.
    const compactLabeled = within(
      canvas.getByRole("navigation", { name: "Compact counts" }),
    );
    for (const [name, digits] of [
      ["Home, 3 unread", "3"],
      ["Business Reports, 12 unread", "12"],
    ] as const) {
      const item = compactLabeled.getByRole("link", { name });
      const compactChip = item.firstElementChild;
      if (!compactChip) throw new Error("expected a chip inside the item");
      await expectInside(countPill(item, digits), compactChip);
    }

    // Compact icon chips: no digits, a dot in the chip's corner, fully inside
    // the bar, which clips.
    const compactIcons = canvas.getByRole("navigation", {
      name: "Compact count icons",
    });
    const compactCanvas = within(compactIcons);
    await expect(compactCanvas.queryByText("3")).toBeNull();
    await expect(compactIcons.getBoundingClientRect().height).toBe(36);
    for (const name of [
      "Home, 3 unread",
      "Business Reports, 12 unread",
      "Settings, 1 unread",
    ]) {
      const item = compactCanvas.getByRole("link", { name });
      const decorations = hiddenDecorations(item);
      await expect(decorations).toHaveLength(1);
      const [dot] = decorations;
      if (!dot) throw new Error("expected a count dot on the item");
      await expect(dot.getBoundingClientRect().width).toBe(8);
      await expect(dot.getBoundingClientRect().height).toBe(8);
      await expectInside(dot, compactIcons);
    }
  },
};

export const TrackGroundWarning: ThisStory = {
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: silenceConsoleWarnings,
  render: () => (
    <Story noDarkMode>
      <Story.Section title="On a lowered ground: the track dissolves">
        <View className="bg-lowered p-m">
          <DestinationsNavBar label="Dissolves" />
        </View>
      </Story.Section>
      <Story.Section title="On the screen">
        <DestinationsNavBar label="On the screen" />
      </Story.Section>
      <Story.Section title="On a card">
        <Box className="surface">
          <DestinationsNavBar label="On a card" />
        </Box>
      </Story.Section>
      <Story.Section title="In a sheet, whose row is lowered">
        <View className="h-[120px] flex-row bg-lowered">
          <SheetWithTabs
            aria-label="Panels"
            value="places"
            tabs={null}
            onValueChange={fn()}
          >
            <View className="p-m">
              <DestinationsNavBar label="In a sheet" />
            </View>
          </SheetWithTabs>
        </View>
      </Story.Section>
      <Story.Section title="On a lowered ground, hidden">
        <View className="hidden bg-lowered p-m">
          <DestinationsNavBar label="Hidden" />
        </View>
        <View className="bg-lowered p-m opacity-0">
          <DestinationsNavBar label="Transparent" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async () => {
    await expect(countWarnings("the ground of its own track")).toBe(
      expectedWarnings(1),
    );
    // The track is the control's own material, never a lowered panel.
    await expect(countWarnings("lowered panel")).toBe(0);
  },
};
