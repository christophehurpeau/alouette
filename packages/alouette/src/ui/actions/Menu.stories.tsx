import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArchiveDuotoneIcon,
  ArchiveRegularIcon,
} from "alouette-icons/phosphor-icons/Archive";
import {
  CopyDuotoneIcon,
  CopyRegularIcon,
} from "alouette-icons/phosphor-icons/Copy";
import {
  GearDuotoneIcon,
  GearRegularIcon,
} from "alouette-icons/phosphor-icons/Gear";
import {
  PencilSimpleDuotoneIcon,
  PencilSimpleRegularIcon,
} from "alouette-icons/phosphor-icons/PencilSimple";
import {
  SignOutDuotoneIcon,
  SignOutRegularIcon,
} from "alouette-icons/phosphor-icons/SignOut";
import {
  TrashDuotoneIcon,
  TrashRegularIcon,
} from "alouette-icons/phosphor-icons/Trash";
import {
  UserCircleDuotoneIcon,
  UserCircleRegularIcon,
} from "alouette-icons/phosphor-icons/UserCircle";
import { type ReactNode, useState } from "react";
import { indeterminateCircularProgressExitDurationMs } from "../feedback/CircularProgress";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Separator } from "../stacks/Separator";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { transparentColor } from "../story-components/transparentColor";
import { ActionErrorMessage } from "./ActionErrorMessage";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { Menu } from "./Menu";
import { MenuItem } from "./MenuItem";
import { useAction } from "./useAction";

type ThisStory = StoryObj<typeof Menu>;

export default {
  title: "alouette/Actions/Menu",
  component: Menu,
  parameters: {
    componentSubtitle:
      "A pressable that opens a list of actions: anchored under its trigger on web, an overlay on native.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<Menu
  label="Account"
  header={<Text className="text-sm text-muted">chris@example.com</Text>}
  render={(trigger) => <Button {...trigger} text="Account" />}
>
  <MenuItem label="Profile" icon={<UserCircleRegularIcon />} onPress={openProfile} />
  <Separator className="my-xxs" />
  <MenuItem label="Log out" icon={<SignOutRegularIcon />} accent="danger" onPress={logOut} />
</Menu>
~~~

- \`render\` hands the trigger its \`ref\`, \`onPress\`, \`aria-haspopup\` and \`aria-expanded\` — spread them onto any pressable
- Use it for actions that are secondary, rare or destructive; a primary action stays a \`Button\` in the bar
- An item runs its \`onPress\` and closes the menu; with \`action\` (from \`useAction\`) the menu stays open while the promise runs and closes once it resolves, and the caller places the \`ActionErrorMessage\` under the trigger; \`accent\` colours its label and icon, \`href\` makes it a real link on web, \`activeIcon\` swaps the glyph while the row is hovered, focused or pressed
- \`shortcut\` shows the keys of the action at the end of the row, on web and where the pointer hovers; the app binds them
- \`header\` renders outside the \`menu\` element, because a menu owns menu items only
- The first item takes focus on open; arrows and Home/End move between items, the pointer moves it as it goes over a row, Escape closes and returns focus to the trigger, Tab and Shift+Tab close and move on from the trigger`,
      },
    },
  },
} satisfies Meta<typeof Menu>;

function AccountMenu(): ReactNode {
  return (
    <Menu
      label="Account"
      header={<Text className="text-sm text-muted">camille@example.com</Text>}
      render={(trigger) => <Button size="sm" text="Account" {...trigger} />}
    >
      <MenuItem
        label="Profile"
        icon={<UserCircleRegularIcon />}
        activeIcon={<UserCircleDuotoneIcon />}
        href="/me"
      />
      <MenuItem
        label="Settings"
        icon={<GearRegularIcon />}
        activeIcon={<GearDuotoneIcon />}
        href="/settings"
      />
      <Separator className="my-xxs" />
      <MenuItem
        label="Log out"
        icon={<SignOutRegularIcon />}
        activeIcon={<SignOutDuotoneIcon />}
        accent="danger"
        onPress={fn()}
      />
    </Menu>
  );
}

// Resolves a color value (a token's hex) the way the computed styles report
// it, for comparing a ground with a token.
function toRgb(color: string, root: HTMLElement): string {
  const probe = document.createElement("span");
  probe.style.color = color;
  root.append(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function rejectAfter(ms: number, message: string): Promise<never> {
  return new Promise((_resolve, reject) => {
    setTimeout(() => {
      reject(new Error(message));
    }, ms);
  });
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

// The error sits under the trigger, outside the menu: a menu holds menu items
// only, and the message outlives the menu once it is closed.
function AsyncMenu(): ReactNode {
  const [archiveCount, setArchiveCount] = useState(0);
  const archive = useAction(
    async () => {
      await delay(500);
      setArchiveCount((count) => count + 1);
    },
    { expectedDurationMs: 1000 },
  );
  const publish = useAction(
    () => rejectAfter(500, "Publishing is paused for maintenance"),
    { expectedDurationMs: 1000 },
  );

  return (
    <View className="gap-xs items-start">
      <Menu
        label="Draft actions"
        render={(trigger) => (
          <Button size="sm" accent="neutral" text="Draft" {...trigger} />
        )}
      >
        <MenuItem
          action={archive}
          label="Archive"
          icon={<ArchiveRegularIcon />}
          activeIcon={<ArchiveDuotoneIcon />}
        />
        <MenuItem action={publish} label="Publish" />
      </Menu>
      <ActionErrorMessage action={publish} errorToMessage={toMessage} />
      <Text>Archived: {archiveCount}</Text>
    </View>
  );
}

function ShortcutsMenu(): ReactNode {
  return (
    <Menu
      label="Page"
      align="start"
      render={(trigger) => (
        <Button size="sm" accent="neutral" text="Page" {...trigger} />
      )}
    >
      <MenuItem
        label="Rename"
        icon={<PencilSimpleRegularIcon />}
        shortcut={["F2"]}
        onPress={fn()}
      />
      <MenuItem
        label="Duplicate with its attachments"
        icon={<CopyRegularIcon />}
        shortcut={["Mod", "Shift", "D"]}
        onPress={fn()}
      />
      <MenuItem
        label="Settings"
        icon={<GearRegularIcon />}
        description="Who can see the page, and where it is published."
        shortcut={["Mod", ","]}
        onPress={fn()}
      />
      <MenuItem label="Profile" icon={<UserCircleRegularIcon />} />
      <MenuItem
        disabled
        label="Archive"
        icon={<ArchiveRegularIcon />}
        shortcut={["Mod", "E"]}
        onPress={fn()}
      />
      <MenuItem
        label="Delete"
        icon={<TrashRegularIcon />}
        accent="danger"
        shortcut={["Mod", "Enter"]}
        onPress={fn()}
      />
    </Menu>
  );
}

export const PreviewMenuStory: ThisStory = {
  name: "Menu Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: () => <AccountMenu />,
};

export const VariantsMenuStory: ThisStory = {
  name: "Menu Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="With a header">
        <AccountMenu />
      </Story.Section>

      <Story.Section withSurface title="Actions only">
        <Menu
          label="Row actions"
          render={(trigger) => (
            <IconButton
              aria-label="Row actions"
              icon={<PencilSimpleRegularIcon />}
              size="sm"
              variant="soft"
              {...trigger}
            />
          )}
        >
          <MenuItem
            label="Rename"
            icon={<PencilSimpleRegularIcon />}
            activeIcon={<PencilSimpleDuotoneIcon />}
            onPress={fn()}
          />
          <MenuItem
            label="Duplicate"
            icon={<CopyRegularIcon />}
            activeIcon={<CopyDuotoneIcon />}
            onPress={fn()}
          />
          <MenuItem disabled label="Archive" onPress={fn()} />
          <Separator className="my-xxs" />
          <MenuItem
            label="Delete"
            icon={<TrashRegularIcon />}
            activeIcon={<TrashDuotoneIcon />}
            accent="danger"
            onPress={fn()}
          />
        </Menu>
      </Story.Section>

      <Story.Section withSurface title="Without activeIcon">
        <Text className="text-sm text-muted">
          The duotone twin is optional: a row with `icon` alone keeps one glyph
          weight through hover, focus and press.
        </Text>
        <Menu
          label="Single weight"
          render={(trigger) => (
            <Button size="sm" accent="neutral" text="Edit" {...trigger} />
          )}
        >
          <MenuItem
            label="Rename"
            icon={<PencilSimpleRegularIcon />}
            onPress={fn()}
          />
          <MenuItem
            label="Duplicate"
            icon={<CopyRegularIcon />}
            onPress={fn()}
          />
        </Menu>
      </Story.Section>

      <Story.Section withSurface title="Checked and description">
        <Text className="text-sm text-muted">
          `checked` makes the rows a set of choices (`menuitemradio`), and
          `description` adds a line under the label.
        </Text>
        <Menu
          label="View"
          render={(trigger) => (
            <Button size="sm" accent="neutral" text="View" {...trigger} />
          )}
        >
          <MenuItem
            checked
            label="Compact"
            description="Show more rows on screen."
            onPress={fn()}
          />
          <MenuItem
            checked={false}
            label="Comfortable"
            description="Give each row more room."
            onPress={fn()}
          />
          <MenuItem disabled checked={false} label="Cards" onPress={fn()} />
        </Menu>
      </Story.Section>

      <Story.Section withSurface title="Without icons">
        <Menu
          label="Sort"
          render={(trigger) => (
            <Button size="sm" accent="neutral" text="Sort" {...trigger} />
          )}
        >
          <MenuItem label="Newest first" onPress={fn()} />
          <MenuItem label="Oldest first" onPress={fn()} />
          <MenuItem label="Name" onPress={fn()} />
        </Menu>
      </Story.Section>

      <Story.Section withSurface title="Shortcuts">
        <ShortcutsMenu />
      </Story.Section>

      <Story.Section withSurface title="Async action">
        <Text className="text-sm text-muted">
          `action` keeps the menu open while its promise runs, the spinner in
          the icon's place (at the end of a row without one), and closes it once
          it resolves. A failure leaves it open; the error reads under the
          trigger.
        </Text>
        <AsyncMenu />
      </Story.Section>
    </Story>
  ),
};

export const ActionMenuStory: ThisStory = {
  name: "Menu Action",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="action">
        <AsyncMenu />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Draft" });

    await userEvent.click(trigger);
    let menu = await screen.findByRole("menu", { name: "Draft actions" });
    const archive = within(menu).getByRole("menuitem", { name: "Archive" });
    await userEvent.click(archive);
    // Open while pending, the row keeping the focus.
    await waitFor(() => expect(archive).toHaveAttribute("aria-busy", "true"));
    await expect(archive).toHaveFocus();
    await expect(menu).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
    await expect(canvas.getByText("Archived: 1")).toBeInTheDocument();

    // Dismissed while pending, then reopened: the action resolving does not
    // close this later opening.
    await userEvent.click(trigger);
    menu = await screen.findByRole("menu", { name: "Draft actions" });
    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Archive" }),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
    await userEvent.click(trigger);
    menu = await screen.findByRole("menu", { name: "Draft actions" });
    await expect(await canvas.findByText("Archived: 2")).toBeInTheDocument();
    await expect(menu).toBeInTheDocument();

    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Publish" }),
    );
    await expect(
      await canvas.findByText("Publishing is paused for maintenance"),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Publishing is paused for maintenance",
    );
    // Ends on the failure icon, once the ring has played its exit.
    await delay(indeterminateCircularProgressExitDurationMs);
    await expect(
      screen.getByRole("menu", { name: "Draft actions" }),
    ).toBeInTheDocument();
  },
};

/** The keys line up at the end of the rows, and stay out of their names. */
export const ShortcutsMenuStory: ThisStory = {
  name: "Menu Shortcuts",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="shortcut">
        <View className="min-h-[360px] items-start">
          <ShortcutsMenu />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Page" }),
    );
    const menu = await screen.findByRole("menu", { name: "Page" });
    finishAnimations();

    const duplicate = within(menu).getByRole("menuitem", {
      name: "Duplicate with its attachments",
    });
    await expect(duplicate.getAttribute("aria-keyshortcuts")).toMatch(
      /^(?:Meta|Control)\+Shift\+D$/,
    );
    await expect(
      within(menu).getByRole("menuitem", { name: "Profile" }),
    ).not.toHaveAttribute("aria-keyshortcuts");

    // The longest label stays on one line where the panel has the room, and
    // wraps before its keys on a narrow screen.
    const label = within(duplicate).getByText("Duplicate with its attachments");
    const range = document.createRange();
    range.selectNodeContents(label);
    if (window.innerWidth >= 768) {
      await expect(range.getClientRects()).toHaveLength(1);
    }
    const keysRights = [
      ...menu.querySelectorAll('[role="menuitem"] > [aria-hidden="true"]'),
    ].flatMap((keys) =>
      keys.querySelector("kbd") ? [keys.getBoundingClientRect().right] : [],
    );
    await expect(keysRights).toHaveLength(5);
    await expect(
      Math.max(...keysRights) - Math.min(...keysRights),
    ).toBeLessThan(1);
    const duplicateKeys = duplicate.querySelector("kbd");
    await expect(
      (duplicateKeys?.getBoundingClientRect().left ?? 0) -
        range.getBoundingClientRect().right,
    ).toBeGreaterThanOrEqual(16);
    await expect(Math.max(...keysRights)).toBeLessThanOrEqual(
      duplicate.getBoundingClientRect().right,
    );
  },
};

function MenuDemo(): ReactNode {
  const [lastAction, setLastAction] = useState("none");

  return (
    <View className="gap-m items-start">
      <Menu
        label="Document actions"
        header={<Text className="text-sm text-muted">report.pdf</Text>}
        render={(trigger) => <Button size="sm" text="Actions" {...trigger} />}
      >
        <MenuItem
          label="Rename"
          icon={<PencilSimpleRegularIcon />}
          activeIcon={<PencilSimpleDuotoneIcon />}
          onPress={() => {
            setLastAction("rename");
          }}
        />
        <MenuItem
          disabled
          label="Archive"
          onPress={() => {
            setLastAction("archive");
          }}
        />
        <MenuItem label="Open" href="/open" />
        <Separator className="my-xxs" />
        <MenuItem
          label="Delete"
          icon={<TrashRegularIcon />}
          activeIcon={<TrashDuotoneIcon />}
          accent="danger"
          onPress={() => {
            setLastAction("delete");
          }}
        />
      </Menu>
      <Text>{`last action: ${lastAction}`}</Text>
    </View>
  );
}

export const TestsMenuStory: ThisStory = {
  name: "Menu Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Document actions">
        {/* At the right, where an end-aligned panel has room to its left. */}
        <View className="items-end">
          <MenuDemo />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The panel is portaled out of the canvas, so it is queried from `screen`.
    const trigger = canvas.getByRole("button", { name: "Actions" });

    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menu = await screen.findByRole("menu", { name: "Document actions" });
    finishAnimations();

    const items = within(menu).getAllByRole("menuitem");
    const [rename, archive, open] = items;
    if (!rename || !archive || !open) {
      throw new Error("expected four menu items");
    }

    await expect(archive).toHaveAttribute("aria-disabled", "true");
    // A real link on web, and a disabled item drops its href.
    await expect(open.tagName).toBe("A");
    await expect(open).toHaveAttribute("href", "/open");
    for (const item of items) {
      await expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        44,
      );
    }
    // The line between the items is the muted one, without a class for it.
    const separator = within(menu).getByRole("separator");
    await expect(getComputedStyle(separator).borderBottomColor).toBe(
      toRgb(
        getComputedStyle(separator).getPropertyValue("--color-border-muted"),
        menu,
      ),
    );
    // The panel is wider than the trigger it hangs off, and right-aligned to it.
    const triggerBox = trigger.getBoundingClientRect();
    const menuBox = menu.getBoundingClientRect();
    await expect(menuBox.width).toBeGreaterThan(triggerBox.width);
    await expect(Math.abs(menuBox.right - triggerBox.right)).toBeLessThan(20);

    // The header sits outside the menu element: a menu owns menu items only.
    await expect(within(menu).queryByText("report.pdf")).toBe(null);
    await expect(screen.getByText("report.pdf")).toBeTruthy();

    // Focus opens on the first item, arrows move over the enabled ones only.
    await waitFor(() => expect(rename).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(open).toHaveFocus();
    // The row holding the keyboard focus wears the soft hover ground, the
    // others none: without it, the arrows would move an invisible cursor.
    const softHover = toRgb(
      getComputedStyle(open).getPropertyValue("--color-interactive-soft-hover"),
      menu,
    );
    await waitFor(() =>
      expect(getComputedStyle(open).backgroundColor).toBe(softHover),
    );
    await expect(
      getComputedStyle(within(menu).getByRole("menuitem", { name: "Delete" }))
        .backgroundColor,
    ).toMatch(transparentColor);
    await userEvent.keyboard("{End}");
    await expect(
      within(menu).getByRole("menuitem", { name: "Delete" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(rename).toHaveFocus();

    // No focus ring on a menu row: the focus follows the pointer here, and the
    // row's own fill already shows where the cursor is. `outline-none` cannot
    // express that in this stack (react-native-css drops `outline-style: none`),
    // hence the zero-width outline this asserts.
    await expect(getComputedStyle(rename).outlineWidth).toBe("0px");

    // The pointer carries the focus with it, so a hovered row is the only lit
    // one; a disabled row takes neither the focus nor the highlight.
    await userEvent.hover(open);
    await expect(open).toHaveFocus();
    await userEvent.hover(archive);
    await expect(open).toHaveFocus();

    // Escape closes and hands the focus back to the trigger.
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    // An item press runs its handler and closes the menu.
    await userEvent.click(trigger);
    await userEvent.click(
      within(await screen.findByRole("menu")).getByRole("menuitem", {
        name: "Rename",
      }),
    );

    await waitFor(() =>
      expect(canvas.getByText("last action: rename")).toBeTruthy(),
    );
    await expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  },
};

/**
 * Tab and Shift+Tab leave the open menu as they would leave its trigger: the
 * menu closes and the focus goes on to the control after (or before) it, never
 * through the items.
 */
export const TabMenuStory: ThisStory = {
  name: "Menu Tab",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Between two controls">
        <View className="flex-row gap-m items-center">
          <Button size="sm" accent="neutral" text="Before" onPress={fn()} />
          <AccountMenu />
          <Button size="sm" accent="neutral" text="After" onPress={fn()} />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Account" });

    await userEvent.click(trigger);
    const menu = await screen.findByRole("menu", { name: "Account" });
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Profile" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{Tab}");
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();

    await userEvent.click(trigger);
    const reopened = await screen.findByRole("menu", { name: "Account" });
    await waitFor(() =>
      expect(
        within(reopened).getByRole("menuitem", { name: "Profile" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
    await expect(canvas.getByRole("button", { name: "Before" })).toHaveFocus();
  },
};

/**
 * An end-aligned menu whose trigger sits at the left edge of the viewport: the
 * panel would open past that edge, and slides back into the viewport.
 */
export const LeftEdgeMenuStory: ThisStory = {
  name: "Menu Left Edge",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="items-start p-xs">
      <MenuDemo />
    </View>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", {
      name: "Actions",
    });
    await userEvent.click(trigger);
    const menu = await screen.findByRole("menu", { name: "Document actions" });
    const menuBox = menu.getBoundingClientRect();
    await expect(menuBox.width).toBeGreaterThan(
      trigger.getBoundingClientRect().width,
    );
    await expect(menuBox.left).toBeGreaterThanOrEqual(8);
    await expect(menuBox.right).toBeLessThanOrEqual(
      document.documentElement.clientWidth - 8,
    );
  },
};

function LongMenu(): ReactNode {
  return (
    <Menu
      label="Scripts"
      align="start"
      header={<Text className="text-sm text-muted">tasks.json</Text>}
      render={(trigger) => <Button size="sm" text="Scripts" {...trigger} />}
    >
      {Array.from({ length: 40 }, (_, index) => (
        <MenuItem
          key={index}
          label={`Script ${String(index + 1)}`}
          onPress={fn()}
        />
      ))}
    </Menu>
  );
}

function scrollParentOf(element: HTMLElement): HTMLElement {
  let parent = element.parentElement;
  while (parent) {
    const { overflowY } = getComputedStyle(parent);
    if (overflowY === "auto" || overflowY === "scroll") return parent;
    parent = parent.parentElement;
  }
  throw new Error("expected the menu items inside a scroll container");
}

function isWithin(inner: DOMRect, outer: DOMRect): boolean {
  return inner.top >= outer.top - 1 && inner.bottom <= outer.bottom + 1;
}

/**
 * More items than the viewport holds below the trigger: the panel stops at
 * the viewport edge and its items scroll, the header staying in place, and
 * the keyboard brings the focused item into view.
 */
export const LongMenuStory: ThisStory = {
  name: "Menu Long",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="items-start p-xs">
      <LongMenu />
    </View>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Scripts" }),
    );
    const menu = await screen.findByRole("menu", { name: "Scripts" });
    finishAnimations();
    const scroller = scrollParentOf(menu);
    const header = screen.getByText("tasks.json");
    const headerTop = header.getBoundingClientRect().top;

    await expect(scroller.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      document.documentElement.clientHeight - 8,
    );
    await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);

    const first = within(menu).getByRole("menuitem", { name: "Script 1" });
    const last = within(menu).getByRole("menuitem", { name: "Script 40" });
    await waitFor(() => expect(first).toHaveFocus());

    await userEvent.keyboard("{End}");
    await expect(last).toHaveFocus();
    await expect(
      isWithin(last.getBoundingClientRect(), scroller.getBoundingClientRect()),
    ).toBe(true);
    await expect(header.getBoundingClientRect().top).toBe(headerTop);
    // The page itself does not move: only the panel scrolls.
    await expect(window.scrollY).toBe(0);

    await userEvent.keyboard("{Home}");
    await expect(first).toHaveFocus();
    await expect(scroller.scrollTop).toBe(0);
  },
};

/**
 * The same menu under a trigger at the bottom of the viewport: the panel
 * keeps room for a few rows rather than shrinking to the sliver left below
 * the trigger, and the page scrolls to them.
 */
export const LongMenuNearEdgeStory: ThisStory = {
  name: "Menu Long Near Edge",
  parameters: {
    reviewtools: { modes: ["light", "dark"] },
    layout: "fullscreen",
  },
  render: () => (
    <View className="h-screen items-start justify-end p-xs">
      <LongMenu />
    </View>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Scripts" }),
    );
    const menu = await screen.findByRole("menu", { name: "Scripts" });
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Script 1" }),
      ).toHaveFocus(),
    );
    const scrollerRect = scrollParentOf(menu).getBoundingClientRect();
    const shownItems = within(menu)
      .getAllByRole("menuitem")
      .filter((item) => isWithin(item.getBoundingClientRect(), scrollerRect));
    await expect(shownItems.length).toBeGreaterThanOrEqual(3);
  },
};
