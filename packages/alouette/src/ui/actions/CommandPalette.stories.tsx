import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BellRegularIcon } from "alouette-icons/phosphor-icons/Bell";
import { FolderPlusRegularIcon } from "alouette-icons/phosphor-icons/FolderPlus";
import { FolderSimpleRegularIcon } from "alouette-icons/phosphor-icons/FolderSimple";
import { GearRegularIcon } from "alouette-icons/phosphor-icons/Gear";
import { HouseRegularIcon } from "alouette-icons/phosphor-icons/House";
import { MoonRegularIcon } from "alouette-icons/phosphor-icons/Moon";
import { TrashRegularIcon } from "alouette-icons/phosphor-icons/Trash";
import { UserPlusRegularIcon } from "alouette-icons/phosphor-icons/UserPlus";
import { type ReactNode, useState } from "react";
import { DensityScope } from "../containers/DensityScope";
import { InputText } from "../inputs/InputText";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { Button } from "./Button";
import {
  CommandPalette,
  CommandPalettePanel,
  type CommandPalettePanelProps,
  type CommandPaletteProps,
} from "./CommandPalette";
import { CommandPaletteItem } from "./CommandPaletteItem";
import { CommandPaletteSection } from "./CommandPaletteSection";
import { useCommandPaletteShortcut } from "./useCommandPaletteShortcut";

type ThisStory = StoryObj<typeof CommandPalette>;

const openHome = fn();
const openSettings = fn();
const createProject = fn();
const switchTheme = fn();

// Called rather than rendered: the palette reads its children.
function renderCommands(): ReactNode {
  return (
    <>
      <CommandPaletteSection title="Go to">
        <CommandPaletteItem
          label="Home"
          icon={<HouseRegularIcon />}
          href="#home"
          onSelect={openHome}
        />
        <CommandPaletteItem
          label="Notifications"
          icon={<BellRegularIcon />}
          href="#notifications"
          onSelect={fn()}
        />
        <CommandPaletteItem
          label="Settings"
          icon={<GearRegularIcon />}
          keywords={["preferences", "account"]}
          hint="G then S"
          href="#settings"
          onSelect={openSettings}
        />
      </CommandPaletteSection>
      <CommandPaletteSection title="Actions">
        <CommandPaletteItem
          label="Create project"
          icon={<FolderPlusRegularIcon />}
          keywords={["new", "add"]}
          hint="C"
          onSelect={createProject}
        />
        <CommandPaletteItem
          disabled
          label="Invite a member"
          icon={<UserPlusRegularIcon />}
          hint="I"
          onSelect={fn()}
        />
        <CommandPaletteItem
          label="Switch theme"
          icon={<MoonRegularIcon />}
          keywords={["dark", "light", "color mode"]}
          onSelect={switchTheme}
        />
      </CommandPaletteSection>
    </>
  );
}

interface CommandPaletteDemoProps extends Omit<
  CommandPaletteProps,
  "aria-label" | "onClose" | "visible"
> {
  onClose?: () => void;
}

function CommandPaletteDemo({
  onClose,
  children = renderCommands(),
  ...props
}: CommandPaletteDemoProps): ReactNode {
  const [visible, setVisible] = useState(false);
  useCommandPaletteShortcut(() => {
    setVisible(true);
  });
  return (
    <>
      <Button
        text="Open commands"
        onPress={() => {
          setVisible(true);
        }}
      />
      <CommandPalette
        {...props}
        aria-label="Commands"
        visible={visible}
        onClose={() => {
          setVisible(false);
          onClose?.();
        }}
      >
        {children}
      </CommandPalette>
    </>
  );
}

export default {
  title: "alouette/Actions/CommandPalette",
  component: CommandPalette,
  parameters: {
    componentSubtitle:
      "A dialog to run a command or reach a place by typing its name.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
const [visible, setVisible] = useState(false);
useCommandPaletteShortcut(() => setVisible(true));

<CommandPalette aria-label="Commands" visible={visible} onClose={() => setVisible(false)}>
  <CommandPaletteSection title="Go to">
    <CommandPaletteItem label="Settings" icon={<GearRegularIcon />} keywords={["preferences"]} href="/settings" onSelect={() => router.push("/settings")} />
  </CommandPaletteSection>
  <CommandPaletteSection title="Actions">
    <CommandPaletteItem label="Create project" hint="C" onSelect={createProject} />
  </CommandPaletteSection>
</CommandPalette>
~~~

- The children are read, not rendered: sections, items and fragments of them, never a component returning some
- The focus stays in the field; Up, Down, Home and End move the highlighted item, Enter runs it, Escape closes and hands the focus back
- The first enabled item is highlighted as soon as there are results
- \`filterItems={false}\` with \`onQueryChange\` and \`pending\` shows results the server filtered
- \`useCommandPaletteShortcut\` binds Mod+K on web; the component listens to nothing by itself
- Actions behind a visible trigger are a \`Menu\`; a value to pick is a \`FilterableSelect\``,
      },
    },
  },
  argTypes: {
    children: { control: false },
    visible: { control: false },
    accent: { control: false },
  },
} satisfies Meta<typeof CommandPalette>;

export const PreviewCommandPaletteStory: ThisStory = {
  name: "CommandPalette Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    placeholder: "Search a command",
    emptyMessage: "No results",
    filterItems: true,
    pending: false,
  },
  render: ({ visible: _visible, onClose: _onClose, ...args }) => (
    <CommandPaletteDemo {...args} />
  ),
};

function DemoPanel(
  props: Omit<CommandPalettePanelProps, "aria-label" | "onClose">,
): ReactNode {
  return (
    <View className="w-full max-w-[640px]">
      <CommandPalettePanel
        aria-label="Commands"
        placeholder="Search a command"
        onClose={fn()}
        {...props}
      >
        {"children" in props ? props.children : renderCommands()}
      </CommandPalettePanel>
    </View>
  );
}

function renderLongCommands(): ReactNode {
  return (
    <CommandPaletteSection title="Projects shared with the alouette and octo-org organizations">
      <CommandPaletteItem
        label="Migration of the shared component documentation to the new site"
        icon={<FolderSimpleRegularIcon />}
        hint="octo-org"
        onSelect={fn()}
      />
      <CommandPaletteItem
        label="Accessibility review of every interactive control before the release"
        onSelect={fn()}
      />
    </CommandPaletteSection>
  );
}

function renderManyCommands(): ReactNode {
  return (
    <CommandPaletteSection title="Projects">
      {Array.from({ length: 20 }, (_, index) => (
        <CommandPaletteItem
          key={index}
          label={`Project ${index + 1}`}
          icon={<FolderSimpleRegularIcon />}
          onSelect={fn()}
        />
      ))}
    </CommandPaletteSection>
  );
}

// The panels render in flow rather than through an open `CommandPalette`,
// whose portal a snapshot never captures.
export const CommandPaletteVariantsStory: ThisStory = {
  name: "CommandPalette Variants",
  render: () => (
    <Story>
      <Story.Section title="Sections, icons and hints">
        <DemoPanel />
      </Story.Section>
      <Story.Section title="Without sections or icons">
        <DemoPanel>
          <CommandPaletteItem label="Home" onSelect={fn()} />
          <CommandPaletteItem label="Settings" onSelect={fn()} />
        </DemoPanel>
      </Story.Section>
      <Story.Section title="Items before the sections">
        <DemoPanel>
          <CommandPaletteItem
            label="Home"
            icon={<HouseRegularIcon />}
            onSelect={fn()}
          />
          <CommandPaletteSection title="Trash">
            <CommandPaletteItem
              label="Empty the trash"
              icon={<TrashRegularIcon />}
              onSelect={fn()}
            />
          </CommandPaletteSection>
        </DemoPanel>
      </Story.Section>
      <Story.Section title="Filtered, on a keyword">
        <DemoPanel query="new" />
      </Story.Section>
      <Story.Section title="First item disabled">
        <DemoPanel>
          <CommandPaletteItem
            disabled
            label="Invite a member"
            icon={<UserPlusRegularIcon />}
            hint="I"
            onSelect={fn()}
          />
          <CommandPaletteItem
            label="Switch theme"
            icon={<MoonRegularIcon />}
            onSelect={fn()}
          />
        </DemoPanel>
      </Story.Section>
      <Story.Section title="Empty">
        <DemoPanel query="billing" />
      </Story.Section>
      <Story.Section title="Empty, own message">
        <DemoPanel query="billing" emptyMessage="No command or page found" />
      </Story.Section>
      <Story.Section title="Pending, without results">
        <DemoPanel pending filterItems={false} query="wet">
          {null}
        </DemoPanel>
      </Story.Section>
      <Story.Section title="Pending, previous results kept">
        <DemoPanel pending filterItems={false} query="wet" />
      </Story.Section>
      <Story.Section title="Long labels">
        <DemoPanel>{renderLongCommands()}</DemoPanel>
      </Story.Section>
      <Story.Section title="Narrow">
        <View className="w-[320px]">
          <DemoPanel>{renderLongCommands()}</DemoPanel>
        </View>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <DemoPanel />
        </DensityScope>
      </Story.Section>
      <Story.Section title="Longer than its height">
        <DemoPanel>{renderManyCommands()}</DemoPanel>
      </Story.Section>
    </Story>
  ),
};

async function openPalette(canvasElement: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(
    within(canvasElement).getByRole("button", { name: "Open commands" }),
  );
  const field = await screen.findByRole("combobox", { name: "Commands" });
  await waitFor(async () => {
    await expect(field).toHaveFocus();
  });
  finishAnimations();
  return field;
}

/** The focus goes back once the panel has faded out. */
async function expectPaletteClosed(focused: HTMLElement): Promise<void> {
  await waitFor(async () => {
    finishAnimations();
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(focused).toHaveFocus();
  });
}

async function expectHighlighted(
  field: HTMLElement,
  label: string,
): Promise<HTMLElement> {
  const option = screen.getByRole("option", { name: label });
  await waitFor(async () => {
    await expect(field).toHaveAttribute("aria-activedescendant", option.id);
  });
  await expect(field).toHaveFocus();
  return option;
}

function optionLabels(): string[] {
  return screen
    .queryAllByRole("option")
    .map((option) => option.getAttribute("aria-label") ?? "");
}

export const OpenCommandPaletteStory: ThisStory = {
  name: "CommandPalette Open",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Near the top of the screen">
        <CommandPaletteDemo />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const field = await openPalette(canvasElement);
    const dialog = screen.getByRole("dialog", { name: "Commands" });
    const { top } = dialog.getBoundingClientRect();
    await expect(top).toBeLessThanOrEqual(96);

    // The results change under the field, which does not move.
    await userEvent.keyboard("theme");
    await waitFor(async () => {
      await expect(optionLabels()).toEqual(["Switch theme"]);
    });
    await expect(dialog.getBoundingClientRect().top).toBe(top);
    await userEvent.clear(field);
    await waitFor(async () => {
      await expect(optionLabels()).toHaveLength(6);
    });
  },
};

export const PhoneCommandPaletteStory: ThisStory = {
  name: "CommandPalette Phone",
  parameters: {
    viewport: {
      options: {
        phone: {
          name: "Phone (375px)",
          styles: { width: "375px", height: "667px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="The width of the screen">
        <CommandPaletteDemo />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await openPalette(canvasElement);
    const { left, right } = screen
      .getByRole("dialog", { name: "Commands" })
      .getBoundingClientRect();
    await expect(left).toBeGreaterThan(0);
    await expect(
      canvasElement.ownerDocument.documentElement.clientWidth - right,
    ).toBeCloseTo(left, 0);
  },
};

const close = fn();

export const CommandPaletteTests: ThisStory = {
  name: "CommandPalette Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Keyboard and presses">
        <CommandPaletteDemo onClose={close} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    for (const spy of [openHome, openSettings, createProject, close]) {
      spy.mockClear();
    }
    const trigger = within(canvasElement).getByRole("button", {
      name: "Open commands",
    });

    await step("a modal dialog holding a combobox", async () => {
      const field = await openPalette(canvasElement);
      const dialog = screen.getByRole("dialog", { name: "Commands" });
      await expect(dialog).toHaveAttribute("aria-modal", "true");
      const listbox = within(dialog).getByRole("listbox", { name: "Commands" });
      await expect(field).toHaveAttribute("aria-expanded", "true");
      await expect(field).toHaveAttribute("aria-controls", listbox.id);
      const goTo = within(listbox).getByRole("group", { name: "Go to" });
      await expect(within(goTo).getAllByRole("option")).toHaveLength(3);

      const settings = within(goTo).getByRole("option", { name: "Settings" });
      await expect(settings).toHaveAccessibleDescription("G then S");
      await expect(settings).toHaveAttribute("href", "#settings");
      await expect(
        settings.getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(44);
    });

    await step("the arrows skip a disabled item and wrap", async () => {
      const field = screen.getByRole("combobox", { name: "Commands" });
      await expectHighlighted(field, "Home");
      await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      await expectHighlighted(field, "Create project");
      await userEvent.keyboard("{ArrowDown}");
      await expectHighlighted(field, "Switch theme");
      await userEvent.keyboard("{ArrowDown}");
      await expectHighlighted(field, "Home");
      await userEvent.keyboard("{End}");
      await expectHighlighted(field, "Switch theme");
      await userEvent.keyboard("{Home}");
      await expectHighlighted(field, "Home");
    });

    await step("a press on a disabled item does nothing", async () => {
      const field = screen.getByRole("combobox", { name: "Commands" });
      const disabled = screen.getByRole("option", { name: "Invite a member" });
      await expect(disabled).toHaveAttribute("aria-disabled", "true");
      await userEvent.click(disabled, { pointerEventsCheck: 0 });
      await expectHighlighted(field, "Home");
      await expect(close).not.toHaveBeenCalled();
    });

    await step("typing filters, the first match highlighted", async () => {
      const field = screen.getByRole("combobox", { name: "Commands" });
      await userEvent.keyboard("{End}pref");
      await waitFor(async () => {
        await expect(optionLabels()).toEqual(["Settings"]);
      });
      await expectHighlighted(field, "Settings");
    });

    await step("Enter runs it, closes and restores the focus", async () => {
      await userEvent.keyboard("{Enter}");
      await waitFor(async () => {
        await expect(openSettings).toHaveBeenCalledTimes(1);
      });
      await expect(close).toHaveBeenCalledTimes(1);
      await expectPaletteClosed(trigger);
    });

    await step(
      "nothing matching is announced, Enter does nothing",
      async () => {
        const field = await openPalette(canvasElement);
        // Uncontrolled, the query starts empty again.
        await expect(field).toHaveValue("");
        await userEvent.keyboard("billing");
        await waitFor(async () => {
          await expect(screen.getByRole("status")).toHaveTextContent(
            "No results",
          );
        });
        await expect(optionLabels()).toEqual([]);
        await userEvent.keyboard("{Enter}");
        await expect(field).toHaveFocus();
        await expect(close).toHaveBeenCalledTimes(1);
      },
    );

    await step("Escape closes and restores the focus", async () => {
      await userEvent.keyboard("{Escape}");
      await waitFor(async () => {
        await expect(close).toHaveBeenCalledTimes(2);
      });
      await expectPaletteClosed(trigger);
    });

    await step("a press runs the item, the link left to the app", async () => {
      await openPalette(canvasElement);
      const { hash } = globalThis.location;
      await userEvent.click(screen.getByRole("option", { name: "Home" }));
      await expect(openHome).toHaveBeenCalledTimes(1);
      await expect(close).toHaveBeenCalledTimes(3);
      await expect(globalThis.location.hash).toBe(hash);
      await expectPaletteClosed(trigger);
    });
  },
};

export const CommandPaletteScrollTests: ThisStory = {
  name: "CommandPalette Scroll Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Longer than its height">
        <CommandPaletteDemo>{renderManyCommands()}</CommandPaletteDemo>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const field = await openPalette(canvasElement);
    const listbox = screen.getByRole("listbox", { name: "Commands" });
    const isInView = (option: HTMLElement): boolean => {
      const frame = listbox.getBoundingClientRect();
      const row = option.getBoundingClientRect();
      return row.top >= frame.top - 1 && row.bottom <= frame.bottom + 1;
    };
    const last = screen.getByRole("option", { name: "Project 20" });
    await expect(isInView(last)).toBe(false);
    await userEvent.keyboard("{ArrowUp}");
    await expectHighlighted(field, "Project 20");
    await waitFor(async () => {
      await expect(isInView(last)).toBe(true);
    });
  },
};

const searchServer = fn();

function ServerSearchDemo(): ReactNode {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(["wetlands", "website"]);
  const [pending, setPending] = useState(false);
  return (
    <>
      <CommandPaletteDemo
        query={query}
        filterItems={false}
        pending={pending}
        onQueryChange={(next) => {
          searchServer(next);
          setQuery(next);
          setPending(true);
        }}
      >
        {results.map((name) => (
          <CommandPaletteItem key={name} label={name} onSelect={fn()} />
        ))}
      </CommandPaletteDemo>
      {/* Stands for the response: pressed by the test, behind the dialog. */}
      <Button
        text="Respond"
        onPress={() => {
          setResults(["archive", "website"]);
          setPending(false);
        }}
      />
    </>
  );
}

export const CommandPaletteServerTests: ThisStory = {
  name: "CommandPalette Server Results Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Filtered by the server">
        <ServerSearchDemo />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    searchServer.mockClear();
    const respond = within(canvasElement).getByRole("button", {
      name: "Respond",
    });
    const field = await openPalette(canvasElement);
    await userEvent.keyboard("zz");
    await expect(searchServer).toHaveBeenLastCalledWith("zz");
    // The previous results stay, unfiltered, until the next are there.
    await expect(optionLabels()).toEqual(["wetlands", "website"]);
    await expect(screen.getByRole("listbox")).toHaveAttribute(
      "aria-busy",
      "true",
    );

    // The item reached meanwhile keeps the cursor, wherever it lands.
    await userEvent.keyboard("{ArrowDown}");
    await expectHighlighted(field, "website");
    respond.click();
    await waitFor(async () => {
      await expect(optionLabels()).toEqual(["archive", "website"]);
    });
    await expectHighlighted(field, "website");

    // A new query puts it back on the first one.
    await userEvent.keyboard("z");
    await expectHighlighted(field, "archive");
  },
};

const modifierKey = /Mac|iPhone|iPad|iPod/u;

export const CommandPaletteShortcutTests: ThisStory = {
  name: "CommandPalette Shortcut Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Mod+K">
        <CommandPaletteDemo />
        <InputText aria-label="Name" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // oxlint-disable-next-line node-js/no-unsupported-features/node-builtins -- the browser's
    const mod = modifierKey.test(navigator.platform) ? "Meta" : "Control";
    const shortcut = `{${mod}>}k{/${mod}}`;

    await step("left to what handles it itself", async () => {
      const trigger = canvas.getByRole("button", { name: "Open commands" });
      const handleKey = (event: KeyboardEvent): void => {
        event.preventDefault();
      };
      trigger.addEventListener("keydown", handleKey);
      trigger.focus();
      await userEvent.keyboard(shortcut);
      trigger.removeEventListener("keydown", handleKey);
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    await step("opens from any other field, and goes back to it", async () => {
      const name = canvas.getByRole("textbox", { name: "Name" });
      await userEvent.click(name);
      await userEvent.keyboard("k");
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await userEvent.keyboard(shortcut);
      const field = await screen.findByRole("combobox", { name: "Commands" });
      await waitFor(async () => {
        await expect(field).toHaveFocus();
      });
      // The dialog listens to Escape once it has faded in.
      finishAnimations();
      await userEvent.click(screen.getByRole("button", { name: "Close" }));
      await expectPaletteClosed(name);
      await expect(name).toHaveValue("k");
    });
  },
};
