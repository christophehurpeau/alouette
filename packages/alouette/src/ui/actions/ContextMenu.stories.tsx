import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CopyDuotoneIcon,
  CopyRegularIcon,
} from "alouette-icons/phosphor-icons/Copy";
import { DotsThreeVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsThreeVertical";
import { FileTextDuotoneIcon } from "alouette-icons/phosphor-icons/FileText";
import {
  PencilSimpleDuotoneIcon,
  PencilSimpleRegularIcon,
} from "alouette-icons/phosphor-icons/PencilSimple";
import {
  TrashDuotoneIcon,
  TrashRegularIcon,
} from "alouette-icons/phosphor-icons/Trash";
import { type ReactNode, useState } from "react";
import { ScopedTheme } from "../containers/ScopedTheme";
import { InputText } from "../inputs/InputText";
import { Icon } from "../primitives/Icon";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Separator } from "../stacks/Separator";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { ContextMenu, type ContextMenuProps } from "./ContextMenu";
import { IconButton } from "./IconButton";
import { Menu } from "./Menu";
import { MenuItem } from "./MenuItem";
import { PressableBox } from "./PressableBox";
import { PressableListItem } from "./PressableListItem";

type ThisStory = StoryObj<typeof ContextMenu>;

export default {
  title: "alouette/Actions/ContextMenu",
  component: ContextMenu,
  parameters: {
    componentSubtitle:
      "The menu of actions of an element, opened by a right click on web and a long press on native.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<ContextMenu
  label="Actions for report.pdf"
  render={(target) => (
    <PressableListItem {...target} onPress={open}>
      <Text>report.pdf</Text>
    </PressableListItem>
  )}
>
  <MenuItem label="Rename" onPress={rename} />
  <MenuItem label="Delete" accent="danger" onPress={remove} />
</ContextMenu>
~~~

- Nothing on screen tells the menu is there: pair it with a \`Menu\` holding the same items behind a visible button
- \`render\` hands the target its params; spread them onto a pressable, which the long press and the keyboard need
- Web opens it at the pointer on a right click, and at the focused element on the context menu key or Shift+F10; native opens it where the long press is
- A text field and selected text keep the browser's own menu, and \`disabled\` leaves it to the whole element
- Items, focus, arrows, Escape and Tab are those of \`Menu\``,
      },
    },
  },
} satisfies Meta<typeof ContextMenu>;

interface DocumentActionsProps {
  onAction: (action: string) => void;
}

function DocumentActions({ onAction }: DocumentActionsProps): ReactNode {
  return (
    <>
      <MenuItem
        label="Rename"
        icon={<PencilSimpleRegularIcon />}
        activeIcon={<PencilSimpleDuotoneIcon />}
        onPress={() => {
          onAction("rename");
        }}
      />
      <MenuItem
        label="Duplicate"
        icon={<CopyRegularIcon />}
        activeIcon={<CopyDuotoneIcon />}
        onPress={() => {
          onAction("duplicate");
        }}
      />
      <Separator className="my-xxs" />
      <MenuItem
        label="Delete"
        icon={<TrashRegularIcon />}
        activeIcon={<TrashDuotoneIcon />}
        accent="danger"
        onPress={() => {
          onAction("delete");
        }}
      />
    </>
  );
}

interface DocumentRowProps extends Pick<
  ContextMenuProps,
  "accent" | "disabled" | "header" | "onOpenChange"
> {
  name: string;
  onAction?: (action: string) => void;
}

function DocumentRow({
  name,
  onAction = fn(),
  ...contextMenuProps
}: DocumentRowProps): ReactNode {
  const label = `Actions for ${name}`;
  const actions = <DocumentActions onAction={onAction} />;
  return (
    <ContextMenu
      {...contextMenuProps}
      label={label}
      render={(target) => (
        <PressableListItem
          {...target}
          aria-label={`Open ${name}`}
          trailing={
            <Menu
              label={label}
              render={(trigger) => (
                <IconButton
                  {...trigger}
                  accent="neutral"
                  variant="soft"
                  aria-label={label}
                  icon={<DotsThreeVerticalRegularIcon />}
                />
              )}
            >
              {actions}
            </Menu>
          }
          onPress={() => {
            onAction("open");
          }}
        >
          <Text className="font-body-bold">{name}</Text>
        </PressableListItem>
      )}
    >
      {actions}
    </ContextMenu>
  );
}

function DocumentCard({ name }: Pick<DocumentRowProps, "name">): ReactNode {
  return (
    <ContextMenu
      label={`Actions for ${name}`}
      render={(target) => (
        <PressableBox
          {...target}
          accent="neutral"
          aria-label={`Open ${name}`}
          className="w-[240px] gap-m p-m"
          onPress={fn()}
        >
          <Icon
            icon={<FileTextDuotoneIcon />}
            size={32}
            className="text-on-tonal"
          />
          <Text className="font-body-bold">{name}</Text>
        </PressableBox>
      )}
    >
      <DocumentActions onAction={fn()} />
    </ContextMenu>
  );
}

function DocumentNote(): ReactNode {
  return (
    <ContextMenu
      label="Actions for the note"
      render={({ ref }) => (
        <View ref={ref} className="surface surface-sm gap-m">
          <Paragraph>The report covers the first quarter.</Paragraph>
          <InputText aria-label="Reply" placeholder="Reply" />
        </View>
      )}
    >
      <DocumentActions onAction={fn()} />
    </ContextMenu>
  );
}

export const ContextMenuPreviewStory: ThisStory = {
  name: "ContextMenu Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { disabled: false },
  render: ({ disabled }) => (
    <DocumentRow name="report.pdf" disabled={disabled} />
  ),
};

export const ContextMenuVariantsStory: ThisStory = {
  name: "ContextMenu Variants",
  render: () => (
    <Story>
      <Story.Section title="Rows with a visible menu of the same actions">
        <View className="gap-xs">
          <DocumentRow name="report.pdf" />
          <DocumentRow name="invoice.pdf" />
        </View>
      </Story.Section>

      <Story.Section title="Card">
        <DocumentCard name="report.pdf" />
      </Story.Section>

      <Story.Section title="Disabled, with the browser's own menu">
        <DocumentRow disabled name="report.pdf" />
      </Story.Section>

      <Story.Section title="A field and selected text keep the browser's menu">
        <DocumentNote />
      </Story.Section>

      <Story.Section title="Long name">
        <View className="w-[320px] gap-xs">
          <DocumentRow name="Quarterly report of the alouette organization, final version.pdf" />
          <DocumentCard name="Quarterly report of the alouette organization, final version.pdf" />
        </View>
      </Story.Section>
    </Story>
  ),
};

interface Coords {
  clientX: number;
  clientY: number;
}

async function rightClick(target: Element, coords: Coords): Promise<void> {
  await userEvent.pointer([
    { keys: "[MouseRight]", target, coords: { ...coords } },
  ]);
}

function pointIn(element: Element, x: number, y: number): Coords {
  const { left, top } = element.getBoundingClientRect();
  return { clientX: Math.round(left + x), clientY: Math.round(top + y) };
}

// The panel is the scrolling list, the padding of its surface around it.
const panelPaddingPx = 8;

/** Whether the event reached the end of its path without being canceled. */
async function leavesBrowserMenu(open: () => Promise<void>): Promise<boolean> {
  let prevented: boolean | undefined;
  const onContextMenu = (event: MouseEvent): void => {
    prevented = event.defaultPrevented;
  };
  window.addEventListener("contextmenu", onContextMenu, { once: true });
  await open();
  if (prevented === undefined) throw new Error("expected a contextmenu event");
  return !prevented;
}

export const ContextMenuOpenStory: ThisStory = {
  name: "ContextMenu Open",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="h-[320px] gap-xs p-m">
      <DocumentRow
        name="report.pdf"
        header={<Text className="text-sm text-muted">report.pdf</Text>}
      />
      <DocumentRow name="invoice.pdf" />
    </View>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("button", {
      name: "Open report.pdf",
    });
    const coords = pointIn(row, 60, 30);
    await rightClick(row, coords);
    const menu = await screen.findByRole("menu", {
      name: "Actions for report.pdf",
    });
    finishAnimations();
    await expect(menu.getBoundingClientRect().left).toBeCloseTo(
      coords.clientX + panelPaddingPx,
      0,
    );
    // Outside the menu element, which owns menu items only.
    await expect(within(menu).queryByText("report.pdf")).toBe(null);
  },
};

export const ContextMenuAccentStory: ThisStory = {
  name: "ContextMenu Accent And Long Header",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="h-[360px] w-[320px] p-m">
      <DocumentRow
        name="report.pdf"
        accent="info"
        header={
          <Text className="font-body-bold text-sm text-accent">
            Quarterly report of the alouette organization, final version.pdf
          </Text>
        }
      />
    </View>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("button", {
      name: "Open report.pdf",
    });
    await rightClick(row, pointIn(row, 60, 30));
    const menu = await screen.findByRole("menu", {
      name: "Actions for report.pdf",
    });
    finishAnimations();
    const { left, right } = menu.getBoundingClientRect();
    await expect(left).toBeGreaterThanOrEqual(8);
    await expect(right).toBeLessThanOrEqual(
      document.documentElement.clientWidth - 8,
    );
  },
};

export const ContextMenuFlippedStory: ThisStory = {
  name: "ContextMenu Flipped",
  parameters: { layout: "fullscreen" },
  render: () => (
    <ScopedTheme theme="dark">
      <View className="h-screen justify-end bg-screen p-m">
        <DocumentRow name="report.pdf" />
      </View>
    </ScopedTheme>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("button", {
      name: "Open report.pdf",
    });
    const { width, height } = row.getBoundingClientRect();
    const coords = pointIn(row, width - 4, height - 4);
    await rightClick(row, coords);
    const menu = await screen.findByRole("menu", {
      name: "Actions for report.pdf",
    });
    finishAnimations();
    const box = menu.getBoundingClientRect();
    await expect(box.bottom).toBeCloseTo(coords.clientY - panelPaddingPx, 0);
    await expect(box.right).toBeCloseTo(coords.clientX - panelPaddingPx, 0);
    // The page does not grow under the flipped panel.
    const page = document.documentElement;
    await expect(page.scrollHeight).toBe(page.clientHeight);
    await expect(window.scrollY).toBe(0);
  },
};

function LoggedRow({
  onOpenChange,
}: Pick<ContextMenuProps, "onOpenChange">): ReactNode {
  const [lastAction, setLastAction] = useState("none");
  return (
    <View className="gap-m">
      <DocumentRow
        name="report.pdf"
        onAction={setLastAction}
        onOpenChange={onOpenChange}
      />
      <Text>{`last action: ${lastAction}`}</Text>
    </View>
  );
}

export const ContextMenuTestsStory: ThisStory = {
  name: "ContextMenu Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onOpenChange: fn() },
  render: ({ onOpenChange }) => (
    <Story noDarkMode>
      <Story.Section title="Row">
        <LoggedRow onOpenChange={onOpenChange} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("button", { name: "Open report.pdf" });
    const findMenu = (): Promise<HTMLElement> =>
      screen.findByRole("menu", { name: "Actions for report.pdf" });
    const expectClosed = (): Promise<void> =>
      waitFor(() => expect(screen.queryByRole("menu")).toBe(null));

    // Opens at the pointer, in place of the browser's menu.
    const coords = pointIn(row, 40, 20);
    await expect(await leavesBrowserMenu(() => rightClick(row, coords))).toBe(
      false,
    );
    let menu = await findMenu();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    finishAnimations();
    let box = menu.getBoundingClientRect();
    await expect(box.left).toBeCloseTo(coords.clientX + panelPaddingPx, 0);
    await expect(box.top).toBeCloseTo(coords.clientY + panelPaddingPx, 0);
    // The right click did not press the row.
    await expect(canvas.getByText("last action: none")).toBeInTheDocument();

    const items = within(menu).getAllByRole("menuitem");
    await expect(items.map((item) => item.textContent)).toEqual([
      "Rename",
      "Duplicate",
      "Delete",
    ]);
    const [rename, duplicate, remove] = items;
    await waitFor(() => expect(rename).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(duplicate).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(remove).toHaveFocus();

    // Escape hands the focus back to the row.
    await userEvent.keyboard("{Escape}");
    await expectClosed();
    await expect(row).toHaveFocus();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    // A right click elsewhere on the row moves the open menu there.
    await rightClick(row, coords);
    await findMenu();
    const movedCoords = pointIn(row, 90, 40);
    await rightClick(row, movedCoords);
    menu = await findMenu();
    await expect(screen.getAllByRole("menu")).toHaveLength(1);
    finishAnimations();
    box = menu.getBoundingClientRect();
    await expect(box.left).toBeCloseTo(movedCoords.clientX + panelPaddingPx, 0);
    await expect(box.top).toBeCloseTo(movedCoords.clientY + panelPaddingPx, 0);

    // An item runs its handler and closes the menu.
    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Duplicate" }),
    );
    await expectClosed();
    await expect(
      canvas.getByText("last action: duplicate"),
    ).toBeInTheDocument();

    // The keyboard opens it under the focused element, whatever coordinates
    // the browser gives the event.
    row.focus();
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    await fireEvent.contextMenu(row, { clientX: 0, clientY: 0 });
    menu = await findMenu();
    finishAnimations();
    box = menu.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    await expect(box.left).toBeCloseTo(rowBox.left + panelPaddingPx, 0);
    await expect(box.top).toBeGreaterThan(rowBox.bottom);
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Rename" }),
      ).toHaveFocus(),
    );
    // Tab goes on from the row, to the button of the same actions.
    await userEvent.keyboard("{Tab}");
    await expectClosed();
    const moreButton = canvas.getByRole("button", {
      name: "Actions for report.pdf",
    });
    await expect(moreButton).toHaveFocus();
    await userEvent.click(moreButton);
    await expect(
      within(await findMenu())
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Rename", "Duplicate", "Delete"]);
    await userEvent.keyboard("{Escape}");
    await expectClosed();
  },
};

export const ContextMenuResizeTestsStory: ThisStory = {
  name: "ContextMenu Resize Tests",
  parameters: { layout: "fullscreen", chromatic: { disableSnapshot: true } },
  render: () => (
    <View className="h-[320px] p-m">
      <DocumentRow name="report.pdf" />
    </View>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("button", {
      name: "Open report.pdf",
    });
    const coords = pointIn(row, 260, 30);
    await rightClick(row, coords);
    const menu = await screen.findByRole("menu", {
      name: "Actions for report.pdf",
    });
    finishAnimations();

    // A play cannot resize its own frame.
    const page = document.documentElement;
    const narrowWidth = coords.clientX + 40;
    Object.defineProperty(page, "clientWidth", {
      configurable: true,
      value: narrowWidth,
    });
    try {
      window.dispatchEvent(new Event("resize"));
      await waitFor(() =>
        expect(menu.getBoundingClientRect().right).toBeCloseTo(
          coords.clientX - panelPaddingPx,
          0,
        ),
      );
    } finally {
      Reflect.deleteProperty(page, "clientWidth");
    }
  },
};

export const ContextMenuBrowserMenuTestsStory: ThisStory = {
  name: "ContextMenu Browser Menu Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Disabled">
        <DocumentRow disabled name="report.pdf" />
      </Story.Section>
      <Story.Section title="Text">
        <DocumentNote />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("button", { name: "Open report.pdf" });
    const field = canvas.getByLabelText("Reply");
    const text = canvas.getByText("The report covers the first quarter.");

    await expect(
      await leavesBrowserMenu(() => rightClick(row, pointIn(row, 40, 20))),
    ).toBe(true);
    await expect(
      await leavesBrowserMenu(() => rightClick(field, pointIn(field, 40, 20))),
    ).toBe(true);

    // The bare event: user-event moves the selection on a press.
    window.getSelection()?.selectAllChildren(text);
    const onText = pointIn(text, 10, 10);
    await fireEvent.pointerDown(text, onText);
    await expect(
      await leavesBrowserMenu(async () => {
        await fireEvent.contextMenu(text, onText);
      }),
    ).toBe(true);
    // From the keyboard too, the key going to the body when nothing is focused.
    await fireEvent.pointerDown(text, { clientX: 0, clientY: 0 });
    await fireEvent.keyDown(document.body, { key: "F10", shiftKey: true });
    await expect(
      await leavesBrowserMenu(async () => {
        await fireEvent.contextMenu(text);
      }),
    ).toBe(true);
    await expect(screen.queryByRole("menu")).toBe(null);

    // Beside the selection, the element's own menu again.
    window.getSelection()?.removeAllRanges();
    await fireEvent.pointerDown(text, onText);
    await fireEvent.contextMenu(text, onText);
    await expect(
      await screen.findByRole("menu", { name: "Actions for the note" }),
    ).toBeInTheDocument();
  },
};
