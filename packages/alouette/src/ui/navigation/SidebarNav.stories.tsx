import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BackpackDuotoneIcon,
  BackpackRegularIcon,
} from "alouette-icons/phosphor-icons/Backpack";
import {
  BinocularsDuotoneIcon,
  BinocularsRegularIcon,
} from "alouette-icons/phosphor-icons/Binoculars";
import {
  GearDuotoneIcon,
  GearRegularIcon,
} from "alouette-icons/phosphor-icons/Gear";
import {
  SquaresFourDuotoneIcon,
  SquaresFourRegularIcon,
} from "alouette-icons/phosphor-icons/SquaresFour";
import {
  UsersDuotoneIcon,
  UsersRegularIcon,
} from "alouette-icons/phosphor-icons/Users";
import { type ReactNode, useState } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { Button } from "../actions/Button";
import { DensityScope } from "../containers/DensityScope";
import { Modal, ModalPanel } from "../containers/Modal";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import {
  countWarnings,
  expectedWarnings,
  silenceConsoleWarnings,
} from "../story-components/consoleWarnings";
import { finishAnimations } from "../story-components/finishAnimations";
import { SidebarNav } from "./SidebarNav";
import { SidebarNavItem } from "./SidebarNavItem";
import { SidebarNavSection } from "./SidebarNavSection";

type ThisStory = StoryObj<typeof SidebarNav>;

export default {
  title: "alouette/Navigation/SidebarNav",
  component: SidebarNav,
  parameters: {
    componentSubtitle:
      "The destinations of an application sidebar, as rows grouped in titled sections. SidebarNav holds the current value; SidebarNavItem children match it against their href and mark themselves aria-current.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<SidebarNav aria-label="Main" value={pathname}>
  <SidebarNavSection>
    <SidebarNavItem href="/" label="Dashboard" icon={<SquaresFourRegularIcon />} />
  </SidebarNavSection>
  <SidebarNavSection title="Team">
    <SidebarNavItem href="/observers" label="Observers" icon={<UsersRegularIcon />} />
  </SidebarNavSection>
</SidebarNav>
~~~

- The current row is the \`emphasis\` pill raised out of the sidebar's \`lowered\` ground — the material of a \`SegmentedBar\` chip, stretched into a \`rounded-sm\` row that sets the menu apart from the pill controls around it — and the others are \`soft\`: no ground at rest, a surface tone on hover
- A titled \`SidebarNavSection\` is a \`group\` named by its title; an untitled one (the primary destinations, first) is a plain column
- \`SidebarNavItem\` is a \`link\` with \`aria-current="page"\`, composing with expo Router's \`<Link asChild>\` exactly like \`NavBarItem\`
- Phones get a \`NavBar\` instead: \`AppSidebarLayout\` hides the sidebar below \`md\``,
      },
    },
  },
  argTypes: {
    disabled: { control: "boolean" },
    accent: {
      control: "select",
      options: [undefined, "brand", "danger", "info", "success", "warning"],
    },
  },
} satisfies Meta<typeof SidebarNav>;

interface SidebarFrameProps {
  children: ReactNode;
}

/** The nav sits on the sidebar's lowered ground in an `AppSidebarLayout`. */
function SidebarFrame({ children }: SidebarFrameProps): ReactNode {
  return <View className="w-[280px] bg-lowered px-sm py-m">{children}</View>;
}

interface DemoSidebarNavProps {
  label: string;
  accent?: Accent;
  disabled?: boolean;
  /** Renders `icon` alone, so the glyph keeps one weight throughout. */
  withoutActiveIcon?: boolean;
  defaultValue?: string;
}

function DemoSidebarNav({
  label,
  accent,
  disabled,
  withoutActiveIcon,
  defaultValue = "/",
}: DemoSidebarNavProps): ReactNode {
  return (
    <SidebarNav
      aria-label={label}
      accent={accent}
      disabled={disabled}
      defaultValue={defaultValue}
    >
      <SidebarNavSection>
        <SidebarNavItem
          href="/"
          label="Dashboard"
          icon={<SquaresFourRegularIcon />}
          activeIcon={
            withoutActiveIcon ? undefined : <SquaresFourDuotoneIcon />
          }
        />
        <SidebarNavItem
          href="/sightings"
          label="Sightings"
          icon={<BinocularsRegularIcon />}
          activeIcon={withoutActiveIcon ? undefined : <BinocularsDuotoneIcon />}
        />
      </SidebarNavSection>
      <SidebarNavSection title="Team">
        <SidebarNavItem
          href="/observers"
          label="Observers"
          icon={<UsersRegularIcon />}
          activeIcon={withoutActiveIcon ? undefined : <UsersDuotoneIcon />}
        />
        <SidebarNavItem
          href="/equipment"
          label="Equipment"
          icon={<BackpackRegularIcon />}
          activeIcon={withoutActiveIcon ? undefined : <BackpackDuotoneIcon />}
        />
      </SidebarNavSection>
      <SidebarNavSection title="Settings">
        <SidebarNavItem
          disabled
          href="/preferences"
          label="Preferences"
          icon={<GearRegularIcon />}
          activeIcon={withoutActiveIcon ? undefined : <GearDuotoneIcon />}
        />
      </SidebarNavSection>
    </SidebarNav>
  );
}

interface CountSidebarNavProps {
  label: string;
  defaultValue?: string;
}

/** Counts on the current, an idle, a long-labeled and a disabled row. */
function CountSidebarNav({
  label,
  defaultValue = "/",
}: CountSidebarNavProps): ReactNode {
  return (
    <SidebarNav aria-label={label} defaultValue={defaultValue}>
      <SidebarNavSection>
        <SidebarNavItem
          href="/"
          label="Dashboard"
          count={3}
          countLabel={(count) => `${count} pending`}
          icon={<SquaresFourRegularIcon />}
          activeIcon={<SquaresFourDuotoneIcon />}
        />
        <SidebarNavItem
          href="/sightings"
          label="Sightings"
          count={128}
          countAccent="danger"
          countLabel={(count) => `${count} pending`}
          icon={<BinocularsRegularIcon />}
          activeIcon={<BinocularsDuotoneIcon />}
        />
        <SidebarNavItem
          href="/species"
          label="A destination whose label is too long for the rail"
          count={7}
          countLabel={(count) => `${count} pending`}
          icon={<UsersRegularIcon />}
          activeIcon={<UsersDuotoneIcon />}
        />
        <SidebarNavItem
          disabled
          href="/preferences"
          label="Preferences"
          count={2}
          countLabel={(count) => `${count} pending`}
          icon={<GearRegularIcon />}
          activeIcon={<GearDuotoneIcon />}
        />
      </SidebarNavSection>
    </SidebarNav>
  );
}

export const PreviewSidebarNavStory: ThisStory = {
  name: "SidebarNav Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <SidebarFrame>
      <SidebarNav aria-label="Main" defaultValue="/" {...args}>
        <SidebarNavSection>
          <SidebarNavItem
            href="/"
            label="Dashboard"
            icon={<SquaresFourRegularIcon />}
            activeIcon={<SquaresFourDuotoneIcon />}
          />
          <SidebarNavItem
            href="/sightings"
            label="Sightings"
            icon={<BinocularsRegularIcon />}
            activeIcon={<BinocularsDuotoneIcon />}
          />
        </SidebarNavSection>
        <SidebarNavSection title="Team">
          <SidebarNavItem
            href="/observers"
            label="Observers"
            icon={<UsersRegularIcon />}
            activeIcon={<UsersDuotoneIcon />}
          />
        </SidebarNavSection>
      </SidebarNav>
    </SidebarFrame>
  ),
};

export const VariantsSidebarNavStory: ThisStory = {
  name: "SidebarNav Variants",
  render: () => (
    <Story>
      <Story.Section title="Sections">
        <SidebarFrame>
          <DemoSidebarNav label="Sections" />
        </SidebarFrame>
      </Story.Section>

      <Story.Section title="Current destination in a titled section">
        <SidebarFrame>
          <DemoSidebarNav label="Titled current" defaultValue="/observers" />
        </SidebarFrame>
      </Story.Section>

      <Story.Section title="No current destination">
        <SidebarFrame>
          <DemoSidebarNav label="No current" defaultValue="/elsewhere" />
        </SidebarFrame>
      </Story.Section>

      <Story.Section title="Without active icon">
        <SidebarFrame>
          <DemoSidebarNav withoutActiveIcon label="Single weight" />
        </SidebarFrame>
      </Story.Section>

      <Story.Section title="Without icons">
        <SidebarFrame>
          <SidebarNav aria-label="Text only" defaultValue="/">
            <SidebarNavSection>
              <SidebarNavItem href="/" label="Dashboard" />
              <SidebarNavItem href="/sightings" label="Sightings" />
            </SidebarNavSection>
            <SidebarNavSection title="Field">
              <SidebarNavItem href="/sites" label="Sites" />
              <SidebarNavItem
                href="/species"
                label="A destination whose label is too long for the rail"
              />
            </SidebarNavSection>
          </SidebarNav>
        </SidebarFrame>
      </Story.Section>

      <Story.Section title="Accent">
        <SidebarFrame>
          <DemoSidebarNav label="Accented" accent="brand" />
        </SidebarFrame>
      </Story.Section>

      <Story.Section title="Disabled">
        <SidebarFrame>
          <DemoSidebarNav disabled label="Disabled" />
        </SidebarFrame>
      </Story.Section>

      <Story.Section title="Count">
        <SidebarFrame>
          <CountSidebarNav label="Counts" />
        </SidebarFrame>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <SidebarFrame>
            <DemoSidebarNav label="Compact" />
          </SidebarFrame>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

export const TestsSidebarNavStory: ThisStory = {
  name: "SidebarNav Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Sections">
        <SidebarFrame>
          <DemoSidebarNav label="Tested" />
        </SidebarFrame>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <SidebarFrame>
            <DemoSidebarNav label="Compact rows" />
          </SidebarFrame>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(canvas.getByRole("navigation", { name: "Tested" }));

    const dashboard = nav.getByRole("link", { name: "Dashboard" });
    const observers = nav.getByRole("link", { name: "Observers" });
    const preferences = nav.getByRole("link", { name: "Preferences" });

    await expect(dashboard).toHaveAttribute("aria-current", "page");
    await expect(dashboard).toHaveAttribute("href", "/");
    await expect(observers).not.toHaveAttribute("aria-current");

    // A titled section is a group named by its visible title.
    const team = nav.getByRole("group", { name: "Team" });
    await expect(within(team).getByRole("link", { name: "Observers" })).toBe(
      observers,
    );

    // Pressing a row makes it the current destination, and the anchor does
    // not navigate on its own.
    const { href } = window.location;
    await userEvent.click(observers);
    await expect(observers).toHaveAttribute("aria-current", "page");
    await expect(dashboard).not.toHaveAttribute("aria-current");
    await expect(window.location.href).toBe(href);

    // A row is a soft pressable, so it rings inside its edge on keyboard focus
    // like every soft one — and its label brightens as it does on hover.
    const equipment = nav.getByRole("link", { name: "Equipment" });
    const labelColor = (name: string): string =>
      getComputedStyle(nav.getByText(name)).color;
    const mutedColor = labelColor("Sightings");
    await userEvent.tab();
    await expect(document.activeElement).toBe(equipment);
    await expect(getComputedStyle(equipment).outlineWidth).toBe("2px");
    await expect(getComputedStyle(equipment).outlineOffset).toBe("-2px");
    await waitFor(() => expect(labelColor("Equipment")).not.toBe(mutedColor));

    // The current row takes the same inset ring, over its raised chip.
    await userEvent.tab({ shift: true });
    await expect(document.activeElement).toBe(observers);
    await expect(getComputedStyle(observers).outlineWidth).toBe("2px");
    await expect(getComputedStyle(observers).outlineOffset).toBe("-2px");
    await waitFor(() => expect(labelColor("Equipment")).toBe(mutedColor));

    // Every row is a 44px touch target, and a control: compact, it is 36px.
    for (const link of nav.getAllByRole("link")) {
      await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        44,
      );
    }
    const compact = within(
      canvas.getByRole("navigation", { name: "Compact rows" }),
    );
    for (const link of compact.getAllByRole("link")) {
      await expect(link.getBoundingClientRect().height).toBe(36);
    }

    // A disabled row drops its href and is never selected.
    await expect(preferences).toHaveAttribute("aria-disabled", "true");
    await expect(preferences).not.toHaveAttribute("href");
    await userEvent.click(preferences, { pointerEventsCheck: 0 });
    await expect(preferences).not.toHaveAttribute("aria-current");
    await expect(observers).toHaveAttribute("aria-current", "page");
  },
};

function LiveCountSidebarNav(): ReactNode {
  const [count, setCount] = useState(0);

  return (
    <View className="gap-m items-start">
      <SidebarFrame>
        <SidebarNav aria-label="Live count" defaultValue="/">
          <SidebarNavSection>
            <SidebarNavItem
              href="/"
              label="Dashboard"
              count={count}
              icon={<SquaresFourRegularIcon />}
            />
            <SidebarNavItem
              href="/proposals"
              label="Proposals"
              count={count}
              countLabel={(value) => `${value} pending`}
              icon={<BinocularsRegularIcon />}
            />
          </SidebarNavSection>
        </SidebarNav>
      </SidebarFrame>
      <View className="flex-row gap-s">
        <Button
          text="Receive 3"
          onPress={() => {
            setCount(3);
          }}
        />
        <Button
          text="Answer all"
          onPress={() => {
            setCount(0);
          }}
        />
      </View>
    </View>
  );
}

/** The pill around a count's digits: the hidden element, not the text. */
function countPill(item: HTMLElement, digits: string): HTMLElement {
  const pill = within(item)
    .getByText(digits)
    .closest<HTMLElement>('[aria-hidden="true"]');
  if (!pill) throw new Error("expected the count pill to be hidden");
  return pill;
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

export const CountTestsSidebarNavStory: ThisStory = {
  name: "SidebarNav Count Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Live count">
        <LiveCountSidebarNav />
      </Story.Section>
      <Story.Section title="Count">
        <SidebarFrame>
          <CountSidebarNav label="Counts" />
        </SidebarFrame>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const live = within(canvas.getByRole("navigation", { name: "Live count" }));
    const proposals = live.getByRole("link", { name: "Proposals" });
    await expect(live.queryByText("3")).toBeNull();
    await expect(proposals).toHaveAttribute("href", "/proposals");
    const dashboardLive = live.getByRole("link", { name: "Dashboard" });

    await userEvent.click(canvas.getByRole("button", { name: "Receive 3" }));

    // The same link, renamed once, with the pill hidden from assistive tech so
    // the count is not announced a second time from the content.
    await waitFor(() =>
      expect(live.getByRole("link", { name: "Proposals, 3 pending" })).toBe(
        proposals,
      ),
    );
    // Without `countLabel`, the bare number.
    await expect(live.getByRole("link", { name: "Dashboard, 3" })).toBe(
      dashboardLive,
    );
    const pill = countPill(proposals, "3");
    finishAnimations();
    await expect(pill.getBoundingClientRect().height).toBe(22);
    // The glyphs, not a line box, sit in the middle of the pill.
    await expectDigitsCentered(pill);
    await expect(pill.getBoundingClientRect().right).toBeLessThanOrEqual(
      proposals.getBoundingClientRect().right,
    );
    await expect(live.getByText("Proposals")).toBeVisible();
    await expect(proposals).toHaveAttribute("href", "/proposals");
    await expect(
      proposals.querySelectorAll("a, button, input, [tabindex]"),
    ).toHaveLength(0);
    await expect(proposals.getBoundingClientRect().height).toBe(44);

    // Pressing the row still selects it, and the anchor does not navigate.
    const { href } = window.location;
    await userEvent.click(proposals);
    await expect(proposals).toHaveAttribute("aria-current", "page");
    await expect(window.location.href).toBe(href);

    await userEvent.click(canvas.getByRole("button", { name: "Answer all" }));
    await waitFor(() =>
      expect(live.getByRole("link", { name: "Proposals" })).toBe(proposals),
    );
    await waitFor(() => expect(live.queryByText("3")).toBeNull());
    await expect(proposals).toHaveAttribute("aria-current", "page");

    const nav = within(canvas.getByRole("navigation", { name: "Counts" }));
    const dashboard = nav.getByRole("link", { name: "Dashboard, 3 pending" });
    await expect(dashboard).toHaveAttribute("aria-current", "page");
    await expect(dashboard).toHaveAttribute("href", "/");

    // A long label truncates; the pill keeps its digits and stays in the row.
    const long = nav.getByRole("link", {
      name: "A destination whose label is too long for the rail, 7 pending",
    });
    const longBox = long.getBoundingClientRect();
    const longPill = countPill(long, "7").getBoundingClientRect();
    await expect(longBox.height).toBe(44);
    await expect(longPill.right).toBeLessThanOrEqual(longBox.right);
    await expect(longPill.width).toBeGreaterThan(0);
    const longLabel = within(long).getByText(
      "A destination whose label is too long for the rail",
    );
    await expect(longLabel.getBoundingClientRect().right).toBeLessThanOrEqual(
      longPill.left,
    );

    // A disabled row keeps its count and still drops its href.
    const preferences = nav.getByRole("link", {
      name: "Preferences, 2 pending",
    });
    await expect(preferences).toHaveAttribute("aria-disabled", "true");
    await expect(preferences).not.toHaveAttribute("href");
    await userEvent.click(preferences, { pointerEventsCheck: 0 });
    await expect(preferences).not.toHaveAttribute("aria-current");
    await expect(dashboard).toHaveAttribute("aria-current", "page");
  },
};

export const SelectedRowGroundWarning: ThisStory = {
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: silenceConsoleWarnings,
  render: () => (
    <Story noDarkMode>
      <Story.Section title="On the white panel of a dialog: the selected row dissolves">
        <ModalPanel title="Menu" onClose={fn()}>
          <DemoSidebarNav label="Dissolves" />
        </ModalPanel>
      </Story.Section>
      <Story.Section title="On a lowered ground">
        <SidebarFrame>
          <DemoSidebarNav label="On a lowered ground" />
        </SidebarFrame>
      </Story.Section>
      <Story.Section title="On a white panel, without a selected row or disabled">
        <ModalPanel title="Menu" onClose={fn()}>
          <DemoSidebarNav label="Not selected" defaultValue="/elsewhere" />
          <DemoSidebarNav disabled label="Disabled" />
        </ModalPanel>
      </Story.Section>
    </Story>
  ),
  play: async () => {
    await expect(countWarnings("selected row of a SidebarNav")).toBe(
      expectedWarnings(1),
    );
  },
};

/** The dialog fades in: the check waits for it. */
export const SelectedRowGroundWarningInAnOpenDialog: ThisStory = {
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: silenceConsoleWarnings,
  render: () => (
    <Modal visible title="Menu" onClose={fn()}>
      <DemoSidebarNav label="Dissolves" />
    </Modal>
  ),
  play: async () => {
    await waitFor(() =>
      expect(countWarnings("selected row of a SidebarNav")).toBe(
        expectedWarnings(1),
      ),
    );
  },
};
