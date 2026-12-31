import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DotsThreeVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsThreeVertical";
import { type ReactNode, useState } from "react";
import { Box } from "../containers/Box";
import { Badge } from "../data/Badge";
import { indeterminateCircularProgressExitDurationMs } from "../feedback/CircularProgress";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Action } from "./Action";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { Menu } from "./Menu";
import { MenuItem } from "./MenuItem";
import {
  PressableListItem,
  type PressableListItemProps,
} from "./PressableListItem";
import { useAction } from "./useAction";

type ThisStory = StoryObj<typeof PressableListItem>;

export default {
  title: "alouette/Actions/PressableListItem",
  component: PressableListItem,
  parameters: {
    componentSubtitle:
      "An interactive list item component for building menus, navigation, and selection interfaces",
  },
} satisfies Meta<typeof PressableListItem>;

export const PreviewListStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    onPress: () => {},
    children: <Text>List Item</Text>,
  },
  render: (args) => <PressableListItem {...args} />,
};

function PressLog({ value }: { value: string }): ReactNode {
  return <Text className="font-mono text-xs text-muted">{value}</Text>;
}

function PullRequestRow(): ReactNode {
  const [pressed, setPressed] = useState("nothing");
  return (
    <View className="gap-xs">
      <PressableListItem
        // Without it the row is announced as "Add dark mode #42 opened 3 days
        // ago Approve Merge" — the whole card read out as one name.
        aria-label="Open Add dark mode"
        className="max-w-[420px]"
        actions={
          <>
            <Button
              size="sm"
              accent="neutral"
              variant="soft"
              text="Approve"
              onPress={() => {
                setPressed("pressed:approve");
              }}
            />
            <Button
              size="sm"
              text="Merge"
              onPress={() => {
                setPressed("pressed:merge");
              }}
            />
          </>
        }
        onPress={() => {
          setPressed("pressed:row");
        }}
      >
        <View className="gap-xxs">
          <Text className="font-body-bold">Add dark mode</Text>
          <View className="flex-row items-center gap-xs">
            <Badge>#42</Badge>
            <Text className="text-sm text-muted">opened 3 days ago</Text>
          </View>
        </View>
      </PressableListItem>
      <PressLog value={pressed} />
    </View>
  );
}

interface DocumentRowProps extends Pick<
  PressableListItemProps,
  "accent" | "disabled" | "href" | "variant"
> {
  name: string;
  onAction?: (action: string) => void;
}

function DocumentRow({
  name,
  onAction = fn(),
  ...rowProps
}: DocumentRowProps): ReactNode {
  const label = `Actions for ${name}`;
  return (
    <PressableListItem
      {...rowProps}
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
          <MenuItem
            label="Rename"
            onPress={() => {
              onAction("rename");
            }}
          />
        </Menu>
      }
      onPress={(event) => {
        event.preventDefault();
        onAction("open");
      }}
    >
      <Text className="font-body-bold">{name}</Text>
    </PressableListItem>
  );
}

function ListItemRow(): ReactNode {
  const [pressed, setPressed] = useState("nothing");
  return (
    <View role="list">
      <PressableListItem
        // `button` is a real <button> on web, and an action nests a second one
        // inside it. `listitem` renders an <li>, which holds buttons legally —
        // at the cost of the row announcing itself as actionable.
        role="listitem"
        aria-label="Open Ship the docs"
        actions={
          <Button
            size="sm"
            text="Publish"
            onPress={() => {
              setPressed("li:publish");
            }}
          />
        }
        onPress={() => {
          setPressed("li:row");
        }}
      >
        <Text className="font-body-bold">Ship the docs</Text>
      </PressableListItem>
      <PressLog value={pressed} />
    </View>
  );
}

function RouterRow(): ReactNode {
  const [navigation, setNavigation] = useState("nothing");
  return (
    <View className="gap-xs">
      <PressableListItem
        href="/pull/42"
        aria-label="Open Ship it"
        className="max-w-[420px]"
        // Routing belongs to the app: the anchor must not follow its own href.
        onPress={(event) => {
          event.preventDefault();
          setNavigation(`prevented:${String(event.defaultPrevented)}`);
        }}
      >
        <View className="gap-xxs">
          <Text className="font-body-bold">Ship it</Text>
          <Text className="text-sm text-muted">opened 3 days ago</Text>
        </View>
      </PressableListItem>
      <PressLog value={navigation} />
    </View>
  );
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

function SyncRow(): ReactNode {
  const [syncCount, setSyncCount] = useState(0);
  const sync = useAction(
    async () => {
      await delay(500);
      setSyncCount((count) => count + 1);
    },
    { expectedDurationMs: 1000 },
  );
  return (
    <View className="gap-xs">
      <PressableListItem action={sync}>
        <Text className="text-on-tonal">Sync calendar</Text>
      </PressableListItem>
      <Text>Syncs: {syncCount}</Text>
    </View>
  );
}

function AsyncRows(): ReactNode {
  return (
    <View className="gap-xs">
      <SyncRow />
      <Action
        expectedDurationMs={1000}
        errorToMessage={toMessage}
        render={(action) => (
          <PressableListItem action={action}>
            <Text className="text-on-tonal">Import contacts</Text>
          </PressableListItem>
        )}
        onPress={() => rejectAfter(500, "The address book is unreachable")}
      />
    </View>
  );
}

export const Variants: ThisStory = {
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <Story
      documentation={
        <Text>
          A row carrying more than a title needs an `aria-label` — without one
          it is announced by everything it holds. `actions` pins buttons to its
          bottom end, each taking the press for itself. `href` makes it a real
          anchor, and is only for a row holding no link of its own. `action`
          (from `useAction` or `Action`) runs a promise, its spinner and outcome
          in the caret's place.
        </Text>
      }
    >
      <Story.Section title="Variants">
        <View className="gap-xs">
          <PressableListItem variant="tonal" onPress={() => {}}>
            <Text className="text-on-tonal">tonal</Text>
          </PressableListItem>
          <PressableListItem variant="filled" onPress={() => {}}>
            <Text className="text-on-accent">filled</Text>
          </PressableListItem>
          <PressableListItem variant="outlined" onPress={() => {}}>
            <Text>outlined</Text>
          </PressableListItem>
        </View>
      </Story.Section>
      <Story.Section title="Basic List">
        <View className="gap-xs">
          <PressableListItem
            onPress={() => {
              console.log("Item 1 pressed");
            }}
          >
            <Text>First Item</Text>
          </PressableListItem>
          <PressableListItem
            onPress={() => {
              console.log("Item 2 pressed");
            }}
          >
            <Text>Second Item</Text>
          </PressableListItem>
          <PressableListItem
            onPress={() => {
              console.log("Item 3 pressed");
            }}
          >
            <Text>Third Item</Text>
          </PressableListItem>
          <PressableListItem
            accent="warning"
            onPress={() => {
              console.log("Warning pressed");
            }}
          >
            <Text className="text-on-tonal">Warning</Text>
          </PressableListItem>
          <PressableListItem
            accent="danger"
            onPress={() => {
              console.log("Danger pressed");
            }}
          >
            <Text className="text-on-tonal">Danger</Text>
          </PressableListItem>
        </View>
      </Story.Section>
      <Story.Section title="Multi-line Content">
        <View className="gap-xs">
          <PressableListItem
            onPress={() => {
              console.log("Notifications");
            }}
          >
            <View className="gap-xxs">
              <Text className="font-body-bold">Notifications</Text>
              <Text className="text-sm text-muted">
                Manage your notification preferences
              </Text>
            </View>
          </PressableListItem>
          <PressableListItem
            onPress={() => {
              console.log("Privacy");
            }}
          >
            <View className="gap-xxs">
              <Text className="font-body-bold">Privacy & Security</Text>
              <Text className="text-sm text-muted">
                Control your privacy settings
              </Text>
            </View>
          </PressableListItem>
          <PressableListItem
            onPress={() => {
              console.log("Account");
            }}
          >
            <View className="gap-xxs">
              <Text className="font-body-bold">Account Settings</Text>
              <Text className="text-sm text-muted">
                Update your account information
              </Text>
            </View>
          </PressableListItem>
        </View>
      </Story.Section>
      <Story.Section title="Menu Example">
        <Box className="rounded-md overflow-hidden">
          <View className="gap-xs p-xs">
            <PressableListItem
              onPress={() => {
                console.log("Profile");
              }}
            >
              <Text>View Profile</Text>
            </PressableListItem>
            <PressableListItem
              onPress={() => {
                console.log("Edit");
              }}
            >
              <Text>Edit Profile</Text>
            </PressableListItem>
            <PressableListItem
              onPress={() => {
                console.log("Share");
              }}
            >
              <Text>Share Profile</Text>
            </PressableListItem>
            <PressableListItem
              accent="danger"
              onPress={() => {
                console.log("Logout");
              }}
            >
              <Text className="text-on-tonal">Logout</Text>
            </PressableListItem>
          </View>
        </Box>
      </Story.Section>
      <Story.Section title="Row with actions">
        <PullRequestRow />
      </Story.Section>
      <Story.Section title="Row with a trailing menu">
        <View className="gap-xs">
          <DocumentRow name="report.pdf" />
          <DocumentRow accent="danger" name="overdue.pdf" />
          <DocumentRow variant="outlined" name="draft.pdf" />
          <DocumentRow href="/documents/linked" name="linked.pdf" />
          <DocumentRow disabled name="archived.pdf" />
          <View className="w-[280px] flex-row">
            <DocumentRow name="Quarterly report of the alouette organization, final version.pdf" />
          </View>
        </View>
      </Story.Section>
      <Story.Section title="Row keeping valid markup">
        <ListItemRow />
      </Story.Section>
      <Story.Section title="Row as a link">
        <RouterRow />
      </Story.Section>
      <Story.Section title="Async action">
        <AsyncRows />
      </Story.Section>
      <Story.Section title="Disabled">
        <View className="gap-xs">
          <PressableListItem disabled onPress={() => {}}>
            <Text>Archived project</Text>
          </PressableListItem>
          <PressableListItem disabled variant="filled" onPress={() => {}}>
            <Text className="text-on-accent">Archived project, filled</Text>
          </PressableListItem>
          <PressableListItem disabled variant="outlined" onPress={() => {}}>
            <Text>Archived project, outlined</Text>
          </PressableListItem>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getAllByRole("button", { name: "First Item" })[0]!;
    const style = getComputedStyle(row);
    // Tokens resolve per scope, so an accented row reads its own values. The
    // browser serializes the color: a production build minifies the raw value
    // (`#fff`, a named color), so it cannot be parsed as six hex digits.
    const tokenOf = (scope: Element, name: string): string => {
      const probe = document.createElement("span");
      probe.style.color = `var(${name})`;
      scope.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    };
    const token = (name: string): string => tokenOf(row, name);

    // A row is the `tonal` material, not the `filled` one: its ground is a
    // tone of the theme and its label keeps the sharp ink, so an un-accented
    // row never renders dark text on the neutral accent's fill.
    await expect(style.backgroundColor).toBe(
      token("--color-interactive-tonal-pressable"),
    );
    await expect(style.backgroundColor).not.toBe(
      token("--color-interactive-filled-pressable"),
    );
    await expect(
      getComputedStyle(within(row).getByText("First Item")).color,
    ).toBe(token("--color-sharp"));

    // Each variant tints the caret for the ground it sits on: the row's own ink
    // over a `tonal` card, white-ish over the accent's fill, muted over the
    // bare surface the other two keep at rest. And every one of them is a card,
    // so every one of them is rounded — PressableBox itself only rounds two.
    const variantRowOf = (
      name: string,
    ): {
      caretColor: string;
      element: HTMLElement;
      style: CSSStyleDeclaration;
    } => {
      const variantRow = canvas.getAllByRole("button", { name })[0]!;
      return {
        caretColor: getComputedStyle(variantRow.querySelector("svg")!).color,
        element: variantRow,
        style: getComputedStyle(variantRow),
      };
    };
    const tonal = variantRowOf("tonal");
    await expect(tonal.caretColor).toBe(
      tokenOf(tonal.element, "--color-on-tonal"),
    );
    const filled = variantRowOf("filled");
    await expect(filled.caretColor).toBe(
      tokenOf(filled.element, "--color-on-accent-muted"),
    );
    const outlined = variantRowOf("outlined");
    await expect(outlined.caretColor).toBe(
      tokenOf(outlined.element, "--color-muted"),
    );
    for (const { style: variantStyle } of [tonal, filled, outlined]) {
      await expect(variantStyle.borderTopLeftRadius).toBe("16px");
    }

    // An accented row tints its card instead of taking the accent's fill — the
    // ground stays light enough for dark ink — and states the accent in its ink
    // (`text-on-tonal`, the accent itself in light mode), which no light
    // tint of a red can do on its own.
    const danger = canvas.getAllByRole("button", { name: "Danger" })[0]!;
    const dangerStyle = getComputedStyle(danger);
    const dangerChannels = [...dangerStyle.backgroundColor.matchAll(/[\d.]+/g)]
      .slice(0, 3)
      .map(Number);
    await expect(new Set(dangerChannels).size).not.toBe(1);
    await expect(Math.min(...dangerChannels)).toBeGreaterThan(200);
    await expect(
      getComputedStyle(within(danger).getByText("Danger")).color,
    ).toBe(tokenOf(danger, "--color-on-tonal"));
    await expect(tokenOf(danger, "--color-on-tonal")).not.toBe(
      tokenOf(danger, "--color-sharp"),
    );

    // aria-label names the row instead of its contents.
    const pullRequest = canvas.getAllByRole("button", {
      name: "Open Add dark mode",
    })[0]!;
    // className reaches the row's own element.
    await expect(getComputedStyle(pullRequest).maxWidth).toBe("420px");

    // Every action takes the press for itself, and the row still presses on its
    // own content.
    const actions = within(pullRequest);
    await userEvent.click(actions.getByRole("button", { name: "Approve" }));
    await expect(canvas.getAllByText("pressed:approve")[0]).toBeTruthy();
    await userEvent.click(actions.getByRole("button", { name: "Merge" }));
    await expect(canvas.getAllByText("pressed:merge")[0]).toBeTruthy();
    await userEvent.click(actions.getByText("Add dark mode"));
    await expect(canvas.getAllByText("pressed:row")[0]).toBeTruthy();

    // The role escape hatch the `actions` caveat points at: an <li>, so the
    // action's <button> is not nested inside another one.
    const listRow = canvas.getAllByRole("listitem", {
      name: "Open Ship the docs",
    })[0]!;
    await expect(listRow.tagName).toBe("LI");
    await userEvent.click(
      within(listRow).getByRole("button", { name: "Publish" }),
    );
    await expect(canvas.getAllByText("li:publish")[0]).toBeTruthy();
    await userEvent.click(within(listRow).getByText("Ship the docs"));
    await expect(canvas.getAllByText("li:row")[0]).toBeTruthy();

    // The anchor is PressableBox's job and asserted there too — repeated here
    // so the row cannot regress to pinning `role="button"` over the href, and
    // so nothing between the two swallows the destination.
    const link = canvas.getAllByRole("link", { name: "Open Ship it" })[0]!;
    await expect(link.tagName).toBe("A");
    await expect(link.getAttribute("href")).toBe("/pull/42");
    // The handler owns the navigation.
    await userEvent.click(link);
    await expect(canvas.getAllByText("prevented:true")[0]).toBeTruthy();
  },
};

function LoggedDocumentRow(
  props: Pick<DocumentRowProps, "href" | "name">,
): ReactNode {
  const [lastAction, setLastAction] = useState("none");
  return (
    <View className="gap-xs">
      <DocumentRow {...props} onAction={setLastAction} />
      <PressLog value={`${props.name}:${lastAction}`} />
    </View>
  );
}

export const TrailingTests: ThisStory = {
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="trailing">
        <LoggedDocumentRow name="report.pdf" />
        <LoggedDocumentRow href="/documents/linked" name="linked.pdf" />
        <View className="w-[280px] flex-row">
          <DocumentRow name="Quarterly report of the organization.pdf" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("button", { name: "Open report.pdf" });
    const more = canvas.getByRole("button", {
      name: "Actions for report.pdf",
    });

    // Beside the row in the document, over it on screen: before the caret,
    // with the full touch target.
    await expect(row).not.toContainElement(more);
    const rowBox = row.getBoundingClientRect();
    const moreBox = more.getBoundingClientRect();
    const caretBox = row.querySelector("svg")!.getBoundingClientRect();
    await expect(moreBox.width).toBeGreaterThanOrEqual(44);
    await expect(moreBox.height).toBeGreaterThanOrEqual(44);
    await expect(moreBox.top).toBeGreaterThanOrEqual(rowBox.top);
    await expect(moreBox.bottom).toBeLessThanOrEqual(rowBox.bottom);
    await expect(caretBox.left - moreBox.right).toBeCloseTo(4, 0);

    // The row is one Tab stop, the control the next.
    row.focus();
    await userEvent.tab();
    await expect(more).toHaveFocus();

    // The control takes its own press, the row keeps the rest, caret included.
    await userEvent.click(more);
    const rename = await screen.findByRole("menuitem", { name: "Rename" });
    await expect(canvas.getByText("report.pdf:none")).toBeInTheDocument();
    await userEvent.click(rename);
    await expect(canvas.getByText("report.pdf:rename")).toBeInTheDocument();
    const underCaret = document.elementFromPoint(
      caretBox.left + caretBox.width / 2,
      caretBox.top + caretBox.height / 2,
    );
    await expect(row).toContainElement(underCaret as HTMLElement);
    await userEvent.click(underCaret!);
    await expect(canvas.getByText("report.pdf:open")).toBeInTheDocument();

    // Not nested in the anchor of a link row either.
    const link = canvas.getByRole("link", { name: "Open linked.pdf" });
    await expect(link.tagName).toBe("A");
    await expect(link).not.toContainElement(
      canvas.getByRole("button", { name: "Actions for linked.pdf" }),
    );

    // Shrinks in a constrained row, as one without `trailing` does.
    const constrained = canvas.getByRole("button", {
      name: "Open Quarterly report of the organization.pdf",
    });
    await expect(constrained.getBoundingClientRect().width).toBeCloseTo(280, 0);
  },
};

export const Disabled: ThisStory = {
  args: { onPress: fn() },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section title="Disabled rows">
        <View className="gap-xs">
          <PressableListItem disabled onPress={args.onPress}>
            <Text>Archived project</Text>
          </PressableListItem>
          <PressableListItem
            disabled
            href="/projects/archived"
            onPress={args.onPress}
          >
            <Text>Archived link</Text>
          </PressableListItem>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("button", { name: "Archived project" });
    await expect(row).toBeDisabled();
    await userEvent.click(row);
    await expect(args.onPress).not.toHaveBeenCalled();

    // A disabled Pressable never sees the press that would cancel the
    // navigation, so the href goes with it.
    const link = canvas.getByRole("link", { name: "Archived link" });
    await expect(link).toHaveAttribute("aria-disabled", "true");
    await expect(link).not.toHaveAttribute("href");
  },
};

export const DenseRow: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    className: "p-xs",
    onPress: () => {},
    children: <Text>Dense row</Text>,
  },
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("button", {
      name: "Dense row",
    });
    const style = getComputedStyle(row);
    // The caller's padding on the named scale replaces the row's `px-m py-m`,
    // which would otherwise win by stylesheet order (`p-*` sorts first).
    await expect(style.paddingLeft).toBe("8px");
    await expect(style.paddingRight).toBe("8px");
    await expect(style.paddingTop).toBe("8px");
    await expect(style.paddingBottom).toBe("8px");
  },
};

export const ActionPress: ThisStory = {
  render: () => (
    <Story noDarkMode>
      <Story.Section title="action">
        <AsyncRows />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const syncRow = canvas.getByRole("button", { name: "Sync calendar" });

    await userEvent.click(syncRow);
    await waitFor(() => expect(syncRow).toHaveAttribute("aria-busy", "true"));
    // Not disabled while pending: the row keeps the focus, and a second press
    // runs nothing.
    await expect(syncRow).not.toBeDisabled();
    await expect(syncRow).toHaveFocus();
    await userEvent.click(syncRow);
    await expect(await canvas.findByText("Syncs: 1")).toBeInTheDocument();
    await expect(syncRow).toHaveAttribute("aria-busy", "false");
    await delay(600);
    await expect(canvas.getByText("Syncs: 1")).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole("button", { name: "Import contacts" }),
    );
    await expect(
      await canvas.findByText("The address book is unreachable"),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "The address book is unreachable",
    );
    // Ends on the failure icon, once the ring has played its exit.
    await delay(indeterminateCircularProgressExitDurationMs);
  },
};
