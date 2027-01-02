import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowsClockwiseRegularIcon } from "alouette-icons/phosphor-icons/ArrowsClockwise";
import { BinocularsRegularIcon } from "alouette-icons/phosphor-icons/Binoculars";
import { FunnelRegularIcon } from "alouette-icons/phosphor-icons/Funnel";
import { MapPinRegularIcon } from "alouette-icons/phosphor-icons/MapPin";
import { SquaresFourRegularIcon } from "alouette-icons/phosphor-icons/SquaresFour";
import { UsersRegularIcon } from "alouette-icons/phosphor-icons/Users";
import { type ReactNode, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { Button } from "../actions/Button";
import { DecisionBar } from "../actions/DecisionBar";
import { IconButton } from "../actions/IconButton";
import { Menu } from "../actions/Menu";
import { MenuItem } from "../actions/MenuItem";
import { Checkbox } from "../inputs/Checkbox";
import { CheckboxGroup } from "../inputs/CheckboxGroup";
import { SidebarNav } from "../navigation/SidebarNav";
import { SidebarNavItem } from "../navigation/SidebarNavItem";
import { SidebarNavSection } from "../navigation/SidebarNavSection";
import { Paragraph } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { finishAnimations } from "../story-components/finishAnimations";
import { AccentScope } from "./AccentScope";
import { Drawer, DrawerPanel, type DrawerProps } from "./Drawer";

type ThisStory = StoryObj<typeof Drawer>;

interface DrawerDemoProps extends Omit<DrawerProps, "onClose" | "visible"> {
  triggerLabel?: string;
  onClose?: () => void;
}

function DrawerDemo({
  triggerLabel = "Open drawer",
  onClose,
  ...props
}: DrawerDemoProps): ReactNode {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button
        accent={props.accent}
        text={triggerLabel}
        onPress={() => {
          setVisible(true);
        }}
      />
      <Drawer
        {...props}
        visible={visible}
        onClose={() => {
          setVisible(false);
          onClose?.();
        }}
      />
    </>
  );
}

function FiltersFooter(): ReactNode {
  return (
    <DecisionBar
      dismissText="Clear"
      primary={<Button text="Apply" onPress={fn()} />}
      onDismiss={fn()}
    />
  );
}

function FiltersBody(): ReactNode {
  return (
    <CheckboxGroup aria-label="Habitats" defaultValues={["wetland"]}>
      <Checkbox value="wetland" label="Wetland" />
      <Checkbox value="forest" label="Forest" />
      <Checkbox value="coast" label="Coast" />
    </CheckboxGroup>
  );
}

function NavigationBody(): ReactNode {
  return (
    <SidebarNav aria-label="Main" value="/">
      <SidebarNavSection>
        <SidebarNavItem
          href="/"
          label="Dashboard"
          icon={<SquaresFourRegularIcon />}
        />
        <SidebarNavItem
          href="/sightings"
          label="Sightings"
          icon={<BinocularsRegularIcon />}
        />
        <SidebarNavItem
          href="/sites"
          label="Sites"
          icon={<MapPinRegularIcon />}
        />
        <SidebarNavItem
          href="/observers"
          label="Observers"
          icon={<UsersRegularIcon />}
        />
      </SidebarNavSection>
    </SidebarNav>
  );
}

function LongBody(): ReactNode {
  return (
    <View className="gap-m">
      {Array.from({ length: 40 }, (_, index) => (
        <Paragraph key={index}>
          Entry {index + 1}. Flamingos gather on the salt lagoons, and leave
          them at dusk for the rice fields.
        </Paragraph>
      ))}
    </View>
  );
}

function RefreshAction(): ReactNode {
  return (
    <IconButton
      accent="neutral"
      variant="soft"
      icon={<ArrowsClockwiseRegularIcon />}
      aria-label="Refresh"
      onPress={fn()}
    />
  );
}

export default {
  title: "alouette/Containers/Drawer",
  component: Drawer,
  parameters: {
    componentSubtitle:
      "A dialog sliding from an edge of the screen: a detail pane, filters, the navigation of a phone, a bottom sheet.",
  },
  argTypes: {
    title: { control: "text" },
    side: { control: "select", options: ["right", "left", "bottom"] },
    size: { control: "select", options: ["sm", "md", "lg"] },
    accent: { control: "select", options: accentsWithoutNeutral },
    hideCloseButton: { control: "boolean" },
  },
} satisfies Meta<typeof Drawer>;

export const DrawerPreviewStory: ThisStory = {
  name: "Drawer Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { title: "Filters", side: "right", size: "md" },
  render: (args) => (
    <DrawerDemo {...args} footer={<FiltersFooter />}>
      <FiltersBody />
    </DrawerDemo>
  ),
};

interface ScreenFrameProps {
  side: "bottom" | "left" | "right";
  children: ReactNode;
}

function ScreenFrame({ side, children }: ScreenFrameProps): ReactNode {
  if (side === "bottom") {
    return (
      <View className="h-[480px] justify-end overflow-hidden bg-translucent pt-xxl">
        {children}
      </View>
    );
  }
  if (side === "left") {
    return (
      <View className="h-[480px] flex-row justify-start overflow-hidden bg-translucent pr-xxl">
        {children}
      </View>
    );
  }
  return (
    <View className="h-[480px] flex-row justify-end overflow-hidden bg-translucent pl-xxl">
      {children}
    </View>
  );
}

// The panels render in flow rather than through an open `Drawer`, whose portal
// a snapshot never captures.
export const DrawerVariantsStory: ThisStory = {
  name: "Drawer Variants",
  render: () => (
    <Story>
      <Story.Section title="Right">
        <ScreenFrame side="right">
          <DrawerPanel
            title="Filters"
            footer={<FiltersFooter />}
            onClose={fn()}
          >
            <FiltersBody />
          </DrawerPanel>
        </ScreenFrame>
      </Story.Section>

      <Story.Section title="Left">
        <ScreenFrame side="left">
          <DrawerPanel side="left" size="sm" title="Wetlands" onClose={fn()}>
            <NavigationBody />
          </DrawerPanel>
        </ScreenFrame>
      </Story.Section>

      <Story.Section title="Bottom">
        <ScreenFrame side="bottom">
          <DrawerPanel
            side="bottom"
            title="Filters"
            footer={<FiltersFooter />}
            onClose={fn()}
          >
            <FiltersBody />
          </DrawerPanel>
        </ScreenFrame>
      </Story.Section>

      <Story.Section title="Sizes">
        <StoryGrid.Col title="sm">
          <ScreenFrame side="right">
            <DrawerPanel
              size="sm"
              title="Filters"
              footer={<FiltersFooter />}
              onClose={fn()}
            >
              <FiltersBody />
            </DrawerPanel>
          </ScreenFrame>
        </StoryGrid.Col>
        <StoryGrid.Col title="lg">
          <ScreenFrame side="right">
            <DrawerPanel
              size="lg"
              title="Filters"
              footer={<FiltersFooter />}
              onClose={fn()}
            >
              <FiltersBody />
            </DrawerPanel>
          </ScreenFrame>
        </StoryGrid.Col>
        <StoryGrid.Col title="sm, bottom">
          <ScreenFrame side="bottom">
            <DrawerPanel
              side="bottom"
              size="sm"
              title="Filters"
              footer={<FiltersFooter />}
              onClose={fn()}
            >
              <FiltersBody />
            </DrawerPanel>
          </ScreenFrame>
        </StoryGrid.Col>
        <StoryGrid.Col title="lg, bottom">
          <ScreenFrame side="bottom">
            <DrawerPanel
              side="bottom"
              size="lg"
              title="Filters"
              footer={<FiltersFooter />}
              onClose={fn()}
            >
              <FiltersBody />
            </DrawerPanel>
          </ScreenFrame>
        </StoryGrid.Col>
      </Story.Section>

      <Story.Section title="Scrolling body">
        <ScreenFrame side="right">
          <DrawerPanel
            title="Field notes"
            footer={<FiltersFooter />}
            onClose={fn()}
          >
            <LongBody />
          </DrawerPanel>
        </ScreenFrame>
        <ScreenFrame side="bottom">
          <DrawerPanel
            side="bottom"
            title="Field notes"
            footer={<FiltersFooter />}
            onClose={fn()}
          >
            <LongBody />
          </DrawerPanel>
        </ScreenFrame>
      </Story.Section>

      <Story.Section title="Icon and header actions">
        <ScreenFrame side="right">
          <DrawerPanel
            title="Sighting"
            icon={<BinocularsRegularIcon />}
            headerActions={<RefreshAction />}
            onClose={fn()}
          >
            <Paragraph>Two greater flamingos on the north lagoon.</Paragraph>
          </DrawerPanel>
        </ScreenFrame>
      </Story.Section>

      <Story.Section title="Close button hidden">
        <ScreenFrame side="right">
          <DrawerPanel
            hideCloseButton
            title="Filters"
            footer={<FiltersFooter />}
            onClose={fn()}
          >
            <FiltersBody />
          </DrawerPanel>
        </ScreenFrame>
      </Story.Section>

      <Story.Section title="Narrow, long title">
        <View className="w-[320px] gap-m">
          <ScreenFrame side="right">
            <DrawerPanel
              title="Sightings of the last survey of the wetlands"
              icon={<BinocularsRegularIcon />}
              headerActions={<RefreshAction />}
              footer={<FiltersFooter />}
              onClose={fn()}
            >
              <FiltersBody />
            </DrawerPanel>
          </ScreenFrame>
          <ScreenFrame side="bottom">
            <DrawerPanel
              side="bottom"
              title="Sightings of the last survey of the wetlands"
              footer={<FiltersFooter />}
              onClose={fn()}
            >
              <FiltersBody />
            </DrawerPanel>
          </ScreenFrame>
        </View>
      </Story.Section>

      <Story.Section title="Accents">
        {accentsWithoutNeutral.map((accent) => (
          <StoryGrid.Col key={accent} title={accent}>
            <AccentScope accent={accent}>
              <ScreenFrame side="right">
                <DrawerPanel
                  title="Filters"
                  icon={<FunnelRegularIcon />}
                  footer={<FiltersFooter />}
                  onClose={fn()}
                >
                  <FiltersBody />
                </DrawerPanel>
              </ScreenFrame>
            </AccentScope>
          </StoryGrid.Col>
        ))}
      </Story.Section>
    </Story>
  ),
};

interface PageProps {
  children: ReactNode;
}

function Page({ children }: PageProps): ReactNode {
  return (
    <View className="flex-1 flex-row items-start gap-m bg-screen p-m">
      {children}
    </View>
  );
}

/** Opens the drawer and waits for its focus trap to have left the trigger. */
async function openDrawer(trigger: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(trigger);
  await waitFor(async () => {
    await expect(trigger).not.toHaveFocus();
  });
  return screen.getByRole("dialog");
}

async function expectDrawerClosed(): Promise<void> {
  await waitFor(async () => {
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
}

function getScrollBox(panel: HTMLElement): HTMLElement {
  const scrollBox = [...panel.querySelectorAll("*")].find((element) => {
    const { overflowY } = getComputedStyle(element);
    return overflowY === "auto" || overflowY === "scroll";
  });
  if (!(scrollBox instanceof HTMLElement)) {
    throw new TypeError("Drawer has no scrollable region");
  }
  return scrollBox;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export const RightOpenStory: ThisStory = {
  name: "Drawer Right Open",
  render: () => (
    <Page>
      <DrawerDemo
        title="Field notes"
        triggerLabel="Open the notes"
        footer={<FiltersFooter />}
      >
        <LongBody />
      </DrawerDemo>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const { documentElement } = canvasElement.ownerDocument;
    const panel = await openDrawer(
      within(canvasElement).getByRole("button", { name: "Open the notes" }),
    );
    finishAnimations();
    const { top, right, bottom, left } = panel.getBoundingClientRect();
    await expect(top).toBeCloseTo(0, 0);
    await expect(right).toBeCloseTo(documentElement.clientWidth, 0);
    await expect(bottom).toBeCloseTo(documentElement.clientHeight, 0);
    await expect(left).toBeGreaterThanOrEqual(48);

    const scrollBox = getScrollBox(panel);
    const title = within(panel).getByRole("heading", { name: "Field notes" });
    const apply = within(panel).getByRole("button", { name: "Apply" });
    const titleTop = title.getBoundingClientRect().top;
    const applyBottom = apply.getBoundingClientRect().bottom;
    await expect(scrollBox.scrollHeight).toBeGreaterThan(
      scrollBox.clientHeight,
    );
    await expect(applyBottom).toBeLessThanOrEqual(bottom);
    scrollBox.scrollTop = 200;
    await expect(title.getBoundingClientRect().top).toBeCloseTo(titleTop, 0);
    await expect(apply.getBoundingClientRect().bottom).toBeCloseTo(
      applyBottom,
      0,
    );
  },
};

export const LeftOpenStory: ThisStory = {
  name: "Drawer Left Open",
  render: () => (
    <Page>
      <DrawerDemo
        side="left"
        size="sm"
        title="Wetlands"
        triggerLabel="Open the navigation"
      >
        <NavigationBody />
      </DrawerDemo>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const { documentElement } = canvasElement.ownerDocument;
    const panel = await openDrawer(
      within(canvasElement).getByRole("button", {
        name: "Open the navigation",
      }),
    );
    finishAnimations();
    const { top, right, bottom, left } = panel.getBoundingClientRect();
    await expect(top).toBeCloseTo(0, 0);
    await expect(left).toBeCloseTo(0, 0);
    await expect(bottom).toBeCloseTo(documentElement.clientHeight, 0);
    await expect(documentElement.clientWidth - right).toBeGreaterThanOrEqual(
      48,
    );
  },
};

export const BottomOpenStory: ThisStory = {
  name: "Drawer Bottom Open",
  render: () => (
    <Page>
      <DrawerDemo
        side="bottom"
        title="Field notes"
        triggerLabel="Open the notes"
        footer={<FiltersFooter />}
      >
        <LongBody />
      </DrawerDemo>
      <DrawerDemo
        side="bottom"
        title="Filters"
        triggerLabel="Open the filters"
        footer={<FiltersFooter />}
      >
        <FiltersBody />
      </DrawerDemo>
    </Page>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const { documentElement } = canvasElement.ownerDocument;

    const expectAlongTheBottom = async (panel: HTMLElement): Promise<void> => {
      const { top, right, bottom, left } = panel.getBoundingClientRect();
      await expect(left).toBeCloseTo(0, 0);
      await expect(right).toBeCloseTo(documentElement.clientWidth, 0);
      await expect(bottom).toBeCloseTo(documentElement.clientHeight, 0);
      await expect(top).toBeGreaterThanOrEqual(48);
    };

    await step("a long body scrolls under a strip of backdrop", async () => {
      const panel = await openDrawer(
        canvas.getByRole("button", { name: "Open the notes" }),
      );
      finishAnimations();
      await expectAlongTheBottom(panel);
      const scrollBox = getScrollBox(panel);
      await expect(scrollBox.scrollHeight).toBeGreaterThan(
        scrollBox.clientHeight,
      );
      await userEvent.keyboard("{Escape}");
      await expectDrawerClosed();
    });

    await step("a short one gives the drawer its height", async () => {
      const panel = await openDrawer(
        canvas.getByRole("button", { name: "Open the filters" }),
      );
      finishAnimations();
      await expectAlongTheBottom(panel);
      const scrollBox = getScrollBox(panel);
      await expect(scrollBox.scrollHeight).toBe(scrollBox.clientHeight);
    });
  },
};

const close = fn();

export const DrawerTests: ThisStory = {
  name: "Drawer Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Accessibility and dismissal">
        <DrawerDemo
          title="Sighting"
          triggerLabel="Open the sighting"
          footer={
            <DecisionBar primary={<Button text="Confirm" onPress={fn()} />} />
          }
          onClose={close}
        >
          <Menu
            label="Sighting actions"
            render={(trigger) => <Button text="Actions" {...trigger} />}
          >
            <MenuItem label="Rename" onPress={fn()} />
          </Menu>
        </DrawerDemo>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    close.mockClear();
    const { documentElement } = canvasElement.ownerDocument;
    const trigger = within(canvasElement).getByRole("button", {
      name: "Open the sighting",
    });

    await step(
      "it is a named modal dialog, which takes the focus",
      async () => {
        const drawer = await openDrawer(trigger);
        await expect(drawer).toHaveAttribute("aria-modal", "true");
        await expect(drawer).toHaveAccessibleName("Sighting");
        await expect(
          within(drawer).getByRole("button", { name: "Close" }),
        ).toHaveFocus();
        await expect(getComputedStyle(documentElement).overflow).toBe("hidden");
      },
    );

    await step("Tab stays inside", async () => {
      const drawer = screen.getByRole("dialog");
      await userEvent.tab();
      await expect(
        within(drawer).getByRole("button", { name: "Actions" }),
      ).toHaveFocus();
      await userEvent.tab();
      await expect(
        within(drawer).getByRole("button", { name: "Confirm" }),
      ).toHaveFocus();
      await userEvent.tab();
      await expect(
        within(drawer).getByRole("button", { name: "Close" }),
      ).toHaveFocus();
    });

    await step("a menu inside takes the first Escape", async () => {
      const drawer = screen.getByRole("dialog");
      await userEvent.click(
        within(drawer).getByRole("button", { name: "Actions" }),
      );
      await screen.findByRole("menu", { name: "Sighting actions" });
      await userEvent.keyboard("{Escape}");
      await waitFor(async () => {
        await expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      });
      await wait(animationDurationsMs.panel * 2);
      await expect(drawer).toBeInTheDocument();
      await expect(close).not.toHaveBeenCalled();
    });

    await step("Escape closes it once, and restores the focus", async () => {
      await userEvent.keyboard("{Escape}{Escape}");
      await expectDrawerClosed();
      await expect(close).toHaveBeenCalledTimes(1);
      await expect(trigger).toHaveFocus();
      await expect(getComputedStyle(documentElement).overflow).not.toBe(
        "hidden",
      );
    });

    await step("a press on the backdrop closes it", async () => {
      const drawer = await openDrawer(trigger);
      finishAnimations();
      const backdrop = canvasElement.ownerDocument.elementFromPoint(4, 4);
      if (!(backdrop instanceof HTMLElement)) {
        throw new TypeError("No element under the corner of the viewport");
      }
      await expect(drawer.contains(backdrop)).toBe(false);
      await userEvent.click(backdrop);
      await expectDrawerClosed();
      await expect(trigger).toHaveFocus();
    });

    await step("the close button closes it", async () => {
      const drawer = await openDrawer(trigger);
      await userEvent.click(
        within(drawer).getByRole("button", { name: "Close" }),
      );
      await expectDrawerClosed();
      await expect(trigger).toHaveFocus();
    });
  },
};
