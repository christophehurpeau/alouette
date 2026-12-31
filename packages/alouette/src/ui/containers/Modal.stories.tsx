import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowsClockwiseRegularIcon } from "alouette-icons/phosphor-icons/ArrowsClockwise";
import { ColumnsRegularIcon } from "alouette-icons/phosphor-icons/Columns";
import { DownloadSimpleRegularIcon } from "alouette-icons/phosphor-icons/DownloadSimple";
import { WarningRegularIcon } from "alouette-icons/phosphor-icons/Warning";
import { type ReactElement, type ReactNode, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { Button } from "../actions/Button";
import { DecisionBar } from "../actions/DecisionBar";
import { IconButton } from "../actions/IconButton";
import { Menu } from "../actions/Menu";
import { MenuItem } from "../actions/MenuItem";
import { PressableListItem } from "../actions/PressableListItem";
import { FilterableSelect } from "../inputs/FilterableSelect";
import { InputDate } from "../inputs/date-time/InputDate";
import { Paragraph } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { finishAnimations } from "../story-components/finishAnimations";
import { AccentScope } from "./AccentScope";
import { Modal, ModalPanel, type ModalProps } from "./Modal";

type ThisStory = StoryObj<typeof Modal>;

// Stateful demo wrapper: a trigger button that opens the modal and manages the
// open/close state, forwarding the props under test.
interface ModalDemoProps extends Omit<ModalProps, "onClose" | "visible"> {
  triggerLabel?: string;
  onClose?: () => void;
}

function ModalDemo({
  triggerLabel = "Open modal",
  onClose,
  ...props
}: ModalDemoProps): ReactNode {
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
      <Modal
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

export default {
  title: "alouette/Containers/Modal",
  component: Modal,
  parameters: {
    componentSubtitle:
      "Accessible dialog overlay with a pinned title header. Dismissible via backdrop, close button, Escape, or Android back.",
  },
  argTypes: {
    title: { control: "text" },
    size: { control: "select", options: ["sm", "md", "lg", "full"] },
    accent: { control: "select", options: accentsWithoutNeutral },
    hideCloseButton: { control: "boolean" },
  },
} satisfies Meta<typeof Modal>;

export const PreviewModalStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    title: "Delete project",
    size: "md",
  },
  render: (args) => (
    <ModalDemo
      {...args}
      footer={
        <DecisionBar
          dismissText="Cancel"
          primary={<Button accent="danger" text="Delete" onPress={fn()} />}
          onDismiss={fn()}
        />
      }
    >
      <Paragraph>
        This permanently removes the project and all of its data. This action
        cannot be undone.
      </Paragraph>
    </ModalDemo>
  ),
};

type ModalSize = Exclude<NonNullable<ModalProps["size"]>, "full">;

// One panel per size: the size drives the panel width, the panel/scroll
// padding, and the header close-button size together.
interface SizePanelsProps {
  render: (size: ModalSize) => ReactElement;
}

interface DemoHeaderActionsProps {
  size?: "md" | "sm";
  onRefresh?: () => void;
}

function DemoHeaderActions({
  size = "md",
  onRefresh = fn(),
}: DemoHeaderActionsProps): ReactNode {
  return (
    <>
      <IconButton
        accent="neutral"
        variant="soft"
        size={size}
        icon={<ColumnsRegularIcon />}
        aria-label="Side by side"
        onPress={fn()}
      />
      <IconButton
        accent="neutral"
        variant="soft"
        size={size}
        icon={<DownloadSimpleRegularIcon />}
        aria-label="Download"
        onPress={fn()}
      />
      <IconButton
        accent="neutral"
        variant="soft"
        size={size}
        icon={<ArrowsClockwiseRegularIcon />}
        aria-label="Refresh"
        onPress={onRefresh}
      />
    </>
  );
}

interface FullPanelProps {
  title: string;
  children: ReactNode;
}

/** `full` takes its height from its frame: the screen, in an open `Modal`. */
function FullPanel({ title, children }: FullPanelProps): ReactNode {
  return (
    <View className="h-[420px]">
      <ModalPanel
        size="full"
        title={title}
        footer={
          <DecisionBar
            dismissText="Request changes"
            primary={<Button text="Approve" onPress={fn()} />}
            onDismiss={fn()}
          />
        }
        onClose={fn()}
      >
        {children}
      </ModalPanel>
    </View>
  );
}

function LongBody(): ReactNode {
  return Array.from({ length: 80 }, (_, index) => (
    <Paragraph key={index}>
      Paragraph {index + 1}. A body longer than the panel scrolls under its
      header and its footer.
    </Paragraph>
  ));
}

function SizePanels({ render }: SizePanelsProps): ReactNode {
  return (
    <>
      <StoryGrid.Col title="sm">{render("sm")}</StoryGrid.Col>
      <StoryGrid.Col title="md">{render("md")}</StoryGrid.Col>
      <StoryGrid.Col title="lg">{render("lg")}</StoryGrid.Col>
    </>
  );
}

// The panels render in flow rather than through an open `Modal`, whose portal
// a snapshot never captures.
export const Variants: ThisStory = {
  render: () => (
    <Story>
      <Story.Section title="Title only">
        <SizePanels
          render={(size) => (
            <ModalPanel size={size} title={`${size} modal`} onClose={fn()}>
              <Paragraph>
                A {size} modal caps its width on wide viewports and shrinks to
                fit narrow screens.
              </Paragraph>
            </ModalPanel>
          )}
        />
      </Story.Section>

      <Story.Section title="With footer actions">
        <SizePanels
          render={(size) => (
            <ModalPanel
              size={size}
              title="Save changes?"
              footer={
                <DecisionBar
                  dismissText="Discard"
                  primary={<Button text="Save" onPress={fn()} />}
                  onDismiss={fn()}
                />
              }
              onClose={fn()}
            >
              <Paragraph>Your changes will be lost if you discard.</Paragraph>
            </ModalPanel>
          )}
        />
      </Story.Section>

      <Story.Section title="With header icon">
        <SizePanels
          render={(size) => (
            <ModalPanel
              size={size}
              title="Heads up"
              icon={<WarningRegularIcon />}
              onClose={fn()}
            >
              <Paragraph>
                The icon is accent-tinted and sits before the title in the
                header.
              </Paragraph>
            </ModalPanel>
          )}
        />
      </Story.Section>

      <Story.Section title="With header actions">
        <SizePanels
          render={(size) => (
            <ModalPanel
              size={size}
              title="Changes"
              icon={<WarningRegularIcon />}
              headerActions={
                <DemoHeaderActions size={size === "sm" ? "sm" : "md"} />
              }
              onClose={fn()}
            >
              <Paragraph>They sit before the close button.</Paragraph>
            </ModalPanel>
          )}
        />
        <StoryGrid.Col title="long title">
          <ModalPanel
            title="Changes since the last review of the wetlands survey"
            headerActions={<DemoHeaderActions />}
            onClose={fn()}
          >
            <Paragraph>
              A title too long to sit beside the actions goes under them.
            </Paragraph>
          </ModalPanel>
        </StoryGrid.Col>
        <StoryGrid.Col title="narrow">
          <View className="w-[320px]">
            <ModalPanel
              title="Changes since the last review"
              icon={<WarningRegularIcon />}
              headerActions={<DemoHeaderActions />}
              onClose={fn()}
            >
              <Paragraph>
                The actions keep their size, whatever the width.
              </Paragraph>
            </ModalPanel>
          </View>
        </StoryGrid.Col>
        <StoryGrid.Col title="close button hidden">
          <ModalPanel
            hideCloseButton
            title="Changes"
            headerActions={<DemoHeaderActions />}
            onClose={fn()}
          >
            <Paragraph>The actions alone end the header.</Paragraph>
          </ModalPanel>
        </StoryGrid.Col>
      </Story.Section>

      <Story.Section title="Close button hidden">
        <SizePanels
          render={(size) => (
            <ModalPanel
              hideCloseButton
              size={size}
              title="Confirm"
              footer={
                <DecisionBar
                  primary={<Button text="Got it" onPress={fn()} />}
                />
              }
              onClose={fn()}
            >
              <Paragraph>
                Dismiss via the backdrop, Escape, or an explicit action.
              </Paragraph>
            </ModalPanel>
          )}
        />
      </Story.Section>

      <Story.Section title="Scrolling body with footer">
        <ModalPanel
          title="Terms of service"
          footer={
            <DecisionBar
              dismissText="Decline"
              primary={<Button text="Accept" onPress={fn()} />}
              onDismiss={fn()}
            />
          }
          onClose={fn()}
        >
          {Array.from({ length: 24 }, (_, index) => (
            <Paragraph key={index}>
              Paragraph {index + 1}. The footer sticks to the bottom of the
              scroll box, and shows a top border only while it covers scrolled
              content.
            </Paragraph>
          ))}
        </ModalPanel>
      </Story.Section>

      <Story.Section title="Full, short body">
        <FullPanel title="Changes">
          <Paragraph>
            The panel keeps its height, and the footer stays at its bottom.
          </Paragraph>
        </FullPanel>
      </Story.Section>

      <Story.Section title="Full, scrolling body">
        <FullPanel title="Changes">
          <LongBody />
        </FullPanel>
      </Story.Section>

      <Story.Section title="Full, narrow with a long title">
        <View className="w-[320px]">
          <FullPanel title="Changes since the last review of the wetlands survey">
            <LongBody />
          </FullPanel>
        </View>
      </Story.Section>

      <Story.Section title="Accents">
        {accentsWithoutNeutral.map((accent) => (
          <StoryGrid.Col key={accent} title={accent}>
            <AccentScope accent={accent}>
              <ModalPanel
                title={`${accent} modal`}
                icon={<WarningRegularIcon />}
                footer={
                  <DecisionBar
                    dismissText="Cancel"
                    primary={<Button text="Confirm" onPress={fn()} />}
                    onDismiss={fn()}
                  />
                }
                onClose={fn()}
              >
                <Paragraph>
                  The accent themes the header icon and the buttons; the panel
                  ground stays neutral.
                </Paragraph>
              </ModalPanel>
            </AccentScope>
          </StoryGrid.Col>
        ))}
      </Story.Section>
    </Story>
  ),
};

// The panel padding is split in half: the panel holds the gutter outside the
// scroll box (panel edge to scrollbar) and the scroll content container holds
// the one inside it (scrollbar to content). Equal halves are what makes the
// scrollbar sit balanced, so both are measured here.
interface ModalRegions {
  scrollBox: HTMLElement;
  outsideGutter: string;
  insideGutter: string;
}

function readModalRegions(panel: HTMLElement): ModalRegions {
  const scrollBox = [...panel.querySelectorAll("*")].find((element) => {
    const { overflowY } = getComputedStyle(element);
    return overflowY === "auto" || overflowY === "scroll";
  });
  const contentContainer = scrollBox?.firstElementChild;
  if (
    !(scrollBox instanceof HTMLElement) ||
    !(scrollBox.parentElement instanceof HTMLElement) ||
    !contentContainer
  ) {
    throw new TypeError("Modal has no scrollable region");
  }
  return {
    scrollBox,
    outsideGutter: getComputedStyle(scrollBox.parentElement).paddingRight,
    insideGutter: getComputedStyle(contentContainer).paddingRight,
  };
}

export const ScrollingBodyStory: ThisStory = {
  name: "Scrolling body",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <ModalDemo title="Terms" triggerLabel="Long content">
      {Array.from({ length: 24 }, (_, index) => (
        <Paragraph key={index}>
          Paragraph {index + 1}. Only the body scrolls once it exceeds ~70% of
          the viewport height — the header stays put above it.
        </Paragraph>
      ))}
    </ModalDemo>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Long content" }));
    const panel = await screen.findByRole("dialog");
    finishAnimations();

    const { scrollBox, outsideGutter, insideGutter } = readModalRegions(panel);
    await expect(outsideGutter).toBe("16px");
    await expect(insideGutter).toBe(outsideGutter);

    const panelLeft = panel.getBoundingClientRect().left;
    const title = screen.getByText("Terms");
    const paragraph = screen.getByText(/^Paragraph 1\./);
    await expect(
      paragraph.getBoundingClientRect().left - panelLeft,
    ).toBeCloseTo(32, 0);
    // Header carries the same inner inset as the scrolling content.
    await expect(title.getBoundingClientRect().left).toBeCloseTo(
      paragraph.getBoundingClientRect().left,
      0,
    );

    // Header is outside the scroll region: it neither scrolls nor moves.
    await expect(scrollBox.contains(title)).toBe(false);
    const titleTop = title.getBoundingClientRect().top;
    scrollBox.scrollTop = scrollBox.scrollHeight;
    await waitFor(async () => {
      await expect(scrollBox.scrollTop).toBeGreaterThan(0);
    });
    await expect(title.getBoundingClientRect().top).toBeCloseTo(titleTop, 0);
  },
};

function findStickyAncestor(from: HTMLElement): HTMLElement {
  for (
    let element: HTMLElement | null = from;
    element;
    element = element.parentElement
  ) {
    if (getComputedStyle(element).position === "sticky") return element;
  }
  throw new TypeError("Modal footer is not sticky");
}

export const ScrollingBodyWithFooterStory: ThisStory = {
  name: "Scrolling body with footer",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <ModalDemo
      title="Terms of service"
      triggerLabel="Long content"
      footer={
        <DecisionBar
          dismissText="Decline"
          primary={<Button text="Accept" onPress={fn()} />}
          onDismiss={fn()}
        />
      }
    >
      {Array.from({ length: 24 }, (_, index) => (
        <Paragraph key={index}>
          Paragraph {index + 1}. The footer sticks to the bottom of the scroll
          box, and shows a top border only while it covers scrolled content.
        </Paragraph>
      ))}
    </ModalDemo>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Long content" }));
    const panel = await screen.findByRole("dialog");
    const { scrollBox } = readModalRegions(panel);
    const footer = findStickyAncestor(
      within(panel).getByRole("button", { name: "Decline" }),
    );

    const transparent = "rgba(0, 0, 0, 0)";
    // Stuck over the remaining content: the border separates it from the body.
    await waitFor(async () => {
      await expect(getComputedStyle(footer).borderTopColor).not.toBe(
        transparent,
      );
    });

    scrollBox.scrollTop = scrollBox.scrollHeight;
    // At the end of the scroll the footer rests in flow — no rule needed.
    await waitFor(async () => {
      await expect(getComputedStyle(footer).borderTopColor).toBe(transparent);
    });
  },
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Opens the dialog and waits until react-native-web has faded it in and made
 * it active: only then does it trap the focus, which leaves the trigger, and
 * listen to Escape.
 */
async function openDialog(trigger: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(trigger);
  await waitFor(async () => {
    await expect(trigger).not.toHaveFocus();
  });
  return screen.getByRole("dialog");
}

async function expectDialogClosed(): Promise<void> {
  // The panel fades out before react-native-web's Modal unmounts it.
  await waitFor(async () => {
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
}

const refresh = fn();

export const HeaderActionsTests: StoryObj<typeof Modal> = {
  name: "Modal Header Actions Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="In a dialog">
        <ModalDemo
          title="Open changes"
          triggerLabel="Open dialog"
          headerActions={<DemoHeaderActions onRefresh={refresh} />}
        >
          <Paragraph>Body content.</Paragraph>
        </ModalDemo>
      </Story.Section>
      <Story.Section title="Narrow">
        <View className="w-[320px]">
          <ModalPanel
            title="Narrow changes"
            headerActions={<DemoHeaderActions />}
            onClose={fn()}
          >
            <Paragraph>Body content.</Paragraph>
          </ModalPanel>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    refresh.mockClear();
    const canvas = within(canvasElement);

    await step("without room, the title goes under the actions", async () => {
      const panel = canvas.getByRole("dialog", { name: "Narrow changes" });
      const title = within(panel).getByRole("heading");
      const action = within(panel).getByRole("button", { name: "Refresh" });
      const close = within(panel).getByRole("button", { name: "Close" });
      await expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        action.getBoundingClientRect().bottom,
      );
      await expect(close.getBoundingClientRect().top).toBeCloseTo(
        action.getBoundingClientRect().top,
        0,
      );
      await expect(close.getBoundingClientRect().right).toBeLessThanOrEqual(
        panel.getBoundingClientRect().right,
      );
    });

    await step("an action runs and leaves the dialog open", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Open dialog" }),
      );
      const dialog = await screen.findByRole("dialog", {
        name: "Open changes",
      });
      finishAnimations();
      const action = within(dialog).getByRole("button", { name: "Refresh" });
      const close = within(dialog).getByRole("button", { name: "Close" });
      await expect(action.getBoundingClientRect().right).toBeLessThanOrEqual(
        close.getBoundingClientRect().left,
      );
      await expect(close.getBoundingClientRect().top).toBeCloseTo(
        action.getBoundingClientRect().top,
        0,
      );
      await userEvent.click(action);
      await expect(refresh).toHaveBeenCalledTimes(1);
      await expect(dialog).toBeInTheDocument();
    });
  },
};

export const FullTests: StoryObj<typeof Modal> = {
  name: "Modal Full Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Full">
        <ModalDemo
          size="full"
          title="Short changes"
          triggerLabel="Open short"
          footer={
            <DecisionBar primary={<Button text="Approve" onPress={fn()} />} />
          }
        >
          <Paragraph>One line.</Paragraph>
        </ModalDemo>
        <ModalDemo size="full" title="Long changes" triggerLabel="Open long">
          <LongBody />
        </ModalDemo>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const { documentElement } = canvasElement.ownerDocument;

    const expectFillsScreen = async (dialog: HTMLElement): Promise<void> => {
      const { top, left, right, bottom } = dialog.getBoundingClientRect();
      await expect(top).toBeGreaterThan(0);
      await expect(left).toBeCloseTo(top, 0);
      await expect(documentElement.clientWidth - right).toBeCloseTo(top, 0);
      await expect(documentElement.clientHeight - bottom).toBeCloseTo(top, 0);
    };

    await step(
      "a short body fills the screen, footer at the bottom",
      async () => {
        const dialog = await openDialog(
          canvas.getByRole("button", { name: "Open short" }),
        );
        finishAnimations();
        await expectFillsScreen(dialog);
        const footer = findStickyAncestor(
          within(dialog).getByRole("button", { name: "Approve" }),
        );
        const { scrollBox } = readModalRegions(dialog);
        // Off by the body's gutter, were the footer not pushed down.
        await expect(footer.getBoundingClientRect().bottom).toBeCloseTo(
          scrollBox.getBoundingClientRect().bottom,
          0,
        );
        await expect(scrollBox.scrollHeight).toBe(scrollBox.clientHeight);
        await userEvent.keyboard("{Escape}");
        await expectDialogClosed();
      },
    );

    await step("a long body scrolls inside the panel", async () => {
      const dialog = await openDialog(
        canvas.getByRole("button", { name: "Open long" }),
      );
      finishAnimations();
      await expectFillsScreen(dialog);
      const { scrollBox } = readModalRegions(dialog);
      await expect(scrollBox.scrollHeight).toBeGreaterThan(
        scrollBox.clientHeight,
      );
      await expect(scrollBox.getBoundingClientRect().bottom).toBeLessThan(
        dialog.getBoundingClientRect().bottom,
      );
    });

    await step("a press in the margin closes it", async () => {
      const outside = canvasElement.ownerDocument.elementFromPoint(4, 4);
      if (!(outside instanceof HTMLElement)) {
        throw new TypeError("No element under the corner of the viewport");
      }
      await userEvent.click(outside);
      await expectDialogClosed();
    });
  },
};

export const FullOpenStory: ThisStory = {
  name: "Modal Full Open",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <ModalDemo
      size="full"
      title="Changes"
      triggerLabel="Open changes"
      footer={
        <DecisionBar
          dismissText="Request changes"
          primary={<Button text="Approve" onPress={fn()} />}
          onDismiss={fn()}
        />
      }
    >
      <LongBody />
    </ModalDemo>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Open changes" }),
    );
    await expect(
      await screen.findByRole("dialog", { name: "Changes" }),
    ).toBeInTheDocument();
    finishAnimations();
  },
};

export const Tests: StoryObj<typeof Modal> = {
  name: "Modal Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Accessibility & dismiss">
        <ModalDemo
          title="Confirm deletion"
          triggerLabel="Open dialog"
          closeButtonAriaLabel="Close dialog"
        >
          <Paragraph>Body content.</Paragraph>
        </ModalDemo>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Open dialog" });
    const root = canvasElement.ownerDocument.documentElement;

    await step("one named dialog, once active", async () => {
      // `getByRole` throws on a second dialog: react-native-web's own root
      // would be one once active, unnamed.
      const dialog = await openDialog(trigger);
      await expect(dialog).toHaveAttribute("aria-modal", "true");
      await expect(dialog).toHaveAccessibleName("Confirm deletion");
      await expect(
        within(dialog).getByRole("heading", {
          level: 2,
          name: "Confirm deletion",
        }),
      ).toBeVisible();
      // The dialog container is not an interactive control: it must not be a
      // tab stop (only the close button and body controls should be focusable).
      await expect(dialog).not.toHaveAttribute("tabindex", "0");
      // The focus opens on the panel's first control, never on the backdrop.
      await expect(
        within(dialog).getByRole("button", { name: "Close dialog" }),
      ).toHaveFocus();
      // The page behind does not scroll while the dialog is open.
      await expect(getComputedStyle(root).overflow).toBe("hidden");

      await userEvent.click(
        within(dialog).getByRole("button", { name: "Close dialog" }),
      );
      await expectDialogClosed();
      await expect(getComputedStyle(root).overflow).not.toBe("hidden");
    });

    await step("a press beside the panel closes it", async () => {
      const dialog = await openDialog(trigger);
      // The corner of the viewport is in the backdrop's padding, outside the
      // panel.
      const outside = canvasElement.ownerDocument.elementFromPoint(4, 4);
      if (!(outside instanceof HTMLElement)) {
        throw new TypeError("No element under the corner of the viewport");
      }
      await expect(dialog.contains(outside)).toBe(false);
      await userEvent.click(outside);
      await expectDialogClosed();
    });

    await step("Escape closes it", async () => {
      await openDialog(trigger);
      await userEvent.keyboard("{Escape}");
      await expectDialogClosed();
    });
  },
};

export const MenuInsideTests: StoryObj<typeof Modal> = {
  name: "Modal With A Menu Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="A menu opened inside the dialog">
        <ModalDemo title="Project settings" triggerLabel="Open settings">
          <Menu
            label="Project actions"
            render={(trigger) => <Button text="Actions" {...trigger} />}
          >
            <MenuItem label="Rename" onPress={fn()} />
          </Menu>
        </ModalDemo>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialog = await openDialog(
      canvas.getByRole("button", { name: "Open settings" }),
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Actions" }),
    );
    await screen.findByRole("menu", { name: "Project actions" });

    // The first Escape is the menu's: the dialog stays, past its fade.
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    await wait(animationDurationsMs.fade * 2);
    await expect(screen.getByRole("dialog")).toBe(dialog);

    await userEvent.keyboard("{Escape}");
    await expectDialogClosed();
  },
};

const pickDate = fn();
const pickCity = fn();

export const PickersInsideTests: StoryObj<typeof Modal> = {
  name: "Modal With Pickers Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Fields opening a panel inside the dialog">
        <ModalDemo title="Edit the event" triggerLabel="Open editor">
          <View className="gap-m">
            <InputDate
              locale="en-GB"
              today="2026-12-18"
              aria-label="Due date"
              defaultValue="2026-12-24"
              onValueChange={pickDate}
            />
            <FilterableSelect
              aria-label="City"
              filterPlaceholder="Filter cities"
              emptyLabel="No city"
              options={[
                { value: "lyon", label: "Lyon" },
                { value: "paris", label: "Paris" },
              ]}
              onValueChange={pickCity}
            />
          </View>
        </ModalDemo>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    pickDate.mockClear();
    pickCity.mockClear();
    const dialog = await openDialog(
      within(canvasElement).getByRole("button", { name: "Open editor" }),
    );

    await step("a calendar is walked with the keyboard", async () => {
      const opener = within(dialog).getByRole("button", {
        name: "Choose a date",
      });
      opener.focus();
      await userEvent.keyboard("{Enter}");
      // The modal gives the focus of what is outside it to its close button.
      await waitFor(async () => {
        await expect(
          screen.getByRole("button", { name: /24 December 2026/ }),
        ).toHaveFocus();
      });
      const calendar = screen.getByRole("dialog", { name: "Due date" });
      const field = within(dialog).getByRole("textbox", { name: "Due date" });
      finishAnimations();
      await expect(
        Math.abs(
          calendar.getBoundingClientRect().right -
            field.getBoundingClientRect().right,
        ),
      ).toBeLessThan(24);
      await expect(calendar.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        field.getBoundingClientRect().bottom,
      );

      await userEvent.keyboard("{ArrowRight}{Enter}");
      await expect(pickDate).toHaveBeenLastCalledWith("2026-12-25");
      await waitFor(async () => {
        await expect(opener).toHaveFocus();
      });
      await expect(dialog).toBeInTheDocument();
    });

    await step("a filter is typed in, and Enter picks", async () => {
      await userEvent.click(
        within(dialog).getByRole("combobox", { name: "City" }),
      );
      const filter = await screen.findByPlaceholderText("Filter cities");
      await waitFor(async () => {
        await expect(filter).toHaveFocus();
      });
      await userEvent.keyboard("par{Enter}");
      await expect(pickCity).toHaveBeenLastCalledWith("paris");
      await wait(animationDurationsMs.fade * 2);
      await expect(dialog).toBeInTheDocument();
    });

    await userEvent.keyboard("{Escape}");
    await expectDialogClosed();
  },
};

const rowPress = fn();

export const InsidePressableRowTests: StoryObj<typeof Modal> = {
  name: "Modal Inside A Pressable Row Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Opened from a row's actions">
        <PressableListItem
          aria-label="Open the row"
          actions={
            <ModalDemo title="Row dialog" triggerLabel="Open row dialog">
              <Paragraph>Inert body text.</Paragraph>
            </ModalDemo>
          }
          onPress={rowPress}
        >
          <Paragraph>Row</Paragraph>
        </PressableListItem>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    rowPress.mockClear();
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole("button", { name: "Open row dialog" }),
    );
    const dialog = await screen.findByRole("dialog");

    // React bubbles a click through the component tree, portal or not: without
    // a boundary, this click reaches the row and presses it.
    await userEvent.click(within(dialog).getByText("Inert body text."));
    await expect(rowPress).not.toHaveBeenCalled();
  },
};
