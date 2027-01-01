import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DotsThreeVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsThreeVertical";
import { type ReactNode, useRef, useState } from "react";
import { Pressable } from "react-native";
import { ReducedMotionContext } from "../../core/ReducedMotionContext";
import { IconButton } from "../actions/IconButton";
import { Menu } from "../actions/Menu";
import { MenuItem } from "../actions/MenuItem";
import { PressableListItem } from "../actions/PressableListItem";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { HeldListItem } from "./HeldListItem";
import { useListHold } from "./ListHoldContext";
import { ListHoldScope } from "./ListHoldScope";
import { PendingUpdatesNotice } from "./PendingUpdatesNotice";
import { listHoldTimingsMs } from "./listHoldStore";
import { useHeldList } from "./useHeldList";

interface Row {
  id: string;
  label: string;
  urgent: boolean;
}

interface ListHoldStoryArgs {
  onOpen: (label: string) => void;
}

type ThisStory = StoryObj<ListHoldStoryArgs>;

/**
 * Stands in for the server. Not an alouette `Button`: a press on one reports
 * a gesture, which would apply the very list it is meant to feed.
 */
function FeedButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}): ReactNode {
  return (
    <Pressable
      role="button"
      className="rounded-xs bg-lowered px-xs py-xxs"
      onPress={onPress}
    >
      <Text className="text-xs">{label}</Text>
    </Pressable>
  );
}

function HoldState(): ReactNode {
  const { held } = useListHold();
  return <Text className="text-xs text-muted">{held ? "Held" : "Live"}</Text>;
}

function RowActions({
  label,
  onSnooze,
}: {
  label: string;
  onSnooze: () => void;
}): ReactNode {
  return (
    <Menu
      label={`Actions for ${label}`}
      render={(trigger) => (
        <IconButton
          {...trigger}
          size="sm"
          variant="soft"
          aria-label={`Actions for ${label}`}
          icon={<DotsThreeVerticalRegularIcon />}
        />
      )}
    >
      <MenuItem label="Snooze" onPress={onSnooze} />
    </Menu>
  );
}

function LiveRows({
  rows,
  onOpen,
  onSnooze,
}: {
  rows: readonly Row[];
  onOpen: (label: string) => void;
  onSnooze: (id: string) => void;
}): ReactNode {
  const entries = useHeldList({
    items: rows,
    keyOf: (row) => row.id,
    isUrgent: (row) => row.urgent,
  });
  return (
    <View className="gap-xs">
      {entries.map((entry) => (
        <HeldListItem key={entry.key} entry={entry}>
          <PressableListItem
            aria-label={`Open ${entry.item.label}`}
            actions={
              <RowActions
                label={entry.item.label}
                onSnooze={() => {
                  onSnooze(entry.key);
                }}
              />
            }
            onPress={() => {
              onOpen(entry.item.label);
            }}
          >
            <Text className="font-body-bold">{entry.item.label}</Text>
          </PressableListItem>
        </HeldListItem>
      ))}
    </View>
  );
}

function useFeed(prefix: string): {
  rows: Row[];
  insert: (urgent: boolean) => void;
  removeLast: () => void;
  moveLastToTop: () => void;
  updateFirst: () => void;
  snooze: (id: string) => void;
} {
  const nextIdRef = useRef(4);
  const [rows, setRows] = useState<Row[]>(() => [
    { id: `${prefix}1`, label: `${prefix} 1`, urgent: false },
    { id: `${prefix}2`, label: `${prefix} 2`, urgent: false },
    { id: `${prefix}3`, label: `${prefix} 3`, urgent: false },
  ]);
  return {
    rows,
    insert: (urgent) => {
      const id = nextIdRef.current++;
      setRows((current) => [
        {
          id: `${prefix}${id}`,
          label: `${urgent ? "Urgent " : ""}${prefix} ${id}`,
          urgent,
        },
        ...current,
      ]);
    },
    removeLast: () => {
      setRows((current) => current.slice(0, -1));
    },
    moveLastToTop: () => {
      setRows((current) =>
        current.length < 2
          ? current
          : [current.at(-1)!, ...current.slice(0, -1)],
      );
    },
    updateFirst: () => {
      setRows((current) =>
        current.map((row, index) =>
          index === 0 ? { ...row, label: `${row.label} (edited)` } : row,
        ),
      );
    },
    snooze: (id) => {
      setRows((current) => current.filter((row) => row.id !== id));
    },
  };
}

function LiveListDemo({
  onOpen,
  nested = false,
}: {
  onOpen: (label: string) => void;
  nested?: boolean;
}): ReactNode {
  const feed = useFeed("Row");
  const nestedFeed = useFeed("Task");
  return (
    <View className="w-[420px] gap-m">
      <View className="flex-row flex-wrap gap-xs">
        <FeedButton
          label="Insert row"
          onPress={() => {
            feed.insert(false);
          }}
        />
        <FeedButton
          label="Insert urgent row"
          onPress={() => {
            feed.insert(true);
          }}
        />
        <FeedButton label="Remove last row" onPress={feed.removeLast} />
        <FeedButton label="Move last row to top" onPress={feed.moveLastToTop} />
        <FeedButton label="Update first row" onPress={feed.updateFirst} />
        {nested ? (
          <FeedButton
            label="Insert task"
            onPress={() => {
              nestedFeed.insert(false);
            }}
          />
        ) : null}
      </View>
      <ListHoldScope className="gap-xs">
        <HoldState />
        <LiveRows rows={feed.rows} onOpen={onOpen} onSnooze={feed.snooze} />
        {nested ? (
          <ListHoldScope className="gap-xs">
            <Text className="font-heading-bold">Tasks</Text>
            <LiveRows
              rows={nestedFeed.rows}
              onOpen={onOpen}
              onSnooze={nestedFeed.snooze}
            />
          </ListHoldScope>
        ) : null}
      </ListHoldScope>
    </View>
  );
}

function StaticEntries(): ReactNode {
  return (
    <View className="w-[420px] gap-xs">
      <HeldListItem
        entry={{
          key: "live",
          item: null,
          placement: undefined,
          status: "live",
        }}
      >
        <PressableListItem onPress={fn()}>
          <Text>Live row</Text>
        </PressableListItem>
      </HeldListItem>
      <HeldListItem
        entry={{
          key: "gone",
          item: null,
          placement: undefined,
          status: "gone",
        }}
      >
        <PressableListItem onPress={fn()}>
          <Text>Ghost: removed while held</Text>
        </PressableListItem>
      </HeldListItem>
      <HeldListItem
        entry={{
          key: "added",
          item: null,
          placement: undefined,
          status: "added",
        }}
      >
        <PressableListItem onPress={fn()}>
          <Text>Added by the last apply</Text>
        </PressableListItem>
      </HeldListItem>
    </View>
  );
}

const meta = {
  title: "alouette/Containers/ListHold",
  parameters: {
    componentSubtitle:
      "Keeps a list fed in real time still while the user is about to press one of its rows, and applies the changes after.",
  },
  args: { onOpen: fn() },
} satisfies Meta<ListHoldStoryArgs>;

export default meta;

export const ListHoldPreviewStory: ThisStory = {
  name: "ListHold Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => <LiveListDemo onOpen={args.onOpen} />,
};

export const ListHoldVariantsStory: ThisStory = {
  name: "ListHold Variants",
  render: (args) => (
    <Story>
      <Story.Section title="Live list">
        <LiveListDemo onOpen={args.onOpen} />
      </Story.Section>
      <Story.Section title="Nested scope (one notice)">
        <LiveListDemo nested onOpen={args.onOpen} />
      </Story.Section>
      <Story.Section title="Rows">
        <StaticEntries />
      </Story.Section>
      <Story.Section title="Notice">
        <View className="items-start gap-xs">
          <PendingUpdatesNotice
            count={1}
            urgent={0}
            label="1 update"
            onApply={fn()}
          />
          <PendingUpdatesNotice
            count={3}
            urgent={1}
            label="3 updates · 1 urgent"
            onApply={fn()}
          />
          <PendingUpdatesNotice
            count={2}
            urgent={2}
            label="2 updates · 2 urgent"
            accent="danger"
            onApply={fn()}
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** A feed change is the server's, never a gesture: no pointer, no press. */
function feed(canvas: ReturnType<typeof within>, label: string): void {
  canvas.getByRole("button", { name: label }).click();
}

/** Waits out the notice's fade-in. */
async function expectNotice(
  canvas: ReturnType<typeof within>,
  label: string,
): Promise<void> {
  const notice = await canvas.findByRole("button", { name: label });
  await waitFor(async () => {
    await expect(notice).toBeVisible();
  });
}

function rowLabels(canvas: ReturnType<typeof within>): string[] {
  return canvas
    .getAllByRole("button", { name: /^Open / })
    .map((row: HTMLElement) => row.getAttribute("aria-label") ?? "");
}

export const HoverHoldsStory: ThisStory = {
  name: "ListHold Hover Holds",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  render: (args) => <LiveListDemo onOpen={args.onOpen} />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Live")).toBeVisible();
    // Mounted before there is anything to announce: a live region inserted
    // with its content is not read.
    const region = canvas.getByRole("status");
    await expect(region).toBeEmptyDOMElement();

    await step("hovering a row holds the list", async () => {
      await userEvent.hover(canvas.getByRole("button", { name: "Open Row 2" }));
      await expect(canvas.getByText("Held")).toBeVisible();
    });

    await step("an insert adds no row and shows the notice", async () => {
      feed(canvas, "Insert row");
      await expectNotice(canvas, "1 update");
      await expect(canvas.getByRole("status")).toBe(region);
      await expect(
        within(region).getByRole("button", { name: "1 update" }),
      ).toBeVisible();
      await expect(rowLabels(canvas)).toEqual([
        "Open Row 1",
        "Open Row 2",
        "Open Row 3",
      ]);
    });

    await step("an urgent insert is counted urgent", async () => {
      feed(canvas, "Insert urgent row");
      await expectNotice(canvas, "2 updates · 1 urgent");
    });

    await step("a removal leaves a ghost in place", async () => {
      feed(canvas, "Remove last row");
      await expectNotice(canvas, "3 updates · 1 urgent");
      await expect(rowLabels(canvas)).toEqual([
        "Open Row 1",
        "Open Row 2",
        "Open Row 3",
      ]);
      await expect(
        canvas.getByRole("button", { name: "Open Row 3" }).closest("[inert]"),
      ).not.toBeNull();
    });

    await step("pressing the notice applies", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "3 updates · 1 urgent" }),
      );
      // The pill fades out on its last count, not on the first one it showed.
      await expect(
        within(region).getByText("3 updates · 1 urgent"),
      ).toBeInTheDocument();
      await expect(within(region).queryByText("1 update")).toBeNull();
      await waitFor(async () => {
        await expect(region).toBeEmptyDOMElement();
      });
      await waitFor(async () => {
        await expect(rowLabels(canvas)).toEqual([
          "Open Urgent Row 5",
          "Open Row 4",
          "Open Row 1",
          "Open Row 2",
        ]);
      });
    });
  },
};

export const HeldWithPendingStory: ThisStory = {
  name: "ListHold Held With Pending",
  parameters: { reviewtools: { modes: ["light", "dark"] }, layout: "padded" },
  render: (args) => <LiveListDemo onOpen={args.onOpen} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Open Row 2" }));
    feed(canvas, "Update first row");
    feed(canvas, "Insert urgent row");
    feed(canvas, "Remove last row");
    // Ends held: the urgent notice over the rows, Row 3 a ghost, Row 1 edited.
    await expectNotice(canvas, "2 updates · 1 urgent");
    const notice = canvas.getByRole("button", { name: "2 updates · 1 urgent" });
    await waitFor(async () => {
      await expect(getComputedStyle(notice).opacity).toBe("1");
    });
    await expect(
      canvas.getByRole("button", { name: "Open Row 1 (edited)" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Open Row 3" }).closest("[inert]"),
    ).not.toBeNull();
  },
};

export const ReleaseAppliesStory: ThisStory = {
  name: "ListHold Release Applies",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  render: (args) => <LiveListDemo onOpen={args.onOpen} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Open Row 2" }));
    feed(canvas, "Move last row to top");
    await canvas.findByRole("button", { name: "1 update" });

    await userEvent.unhover(canvas.getByRole("button", { name: "Open Row 2" }));
    await expect(canvas.getByText("Held")).toBeVisible();
    await expect(rowLabels(canvas)[0]).toBe("Open Row 1");

    await waitFor(
      async () => {
        await expect(rowLabels(canvas)[0]).toBe("Open Row 3");
      },
      { timeout: listHoldTimingsMs.release * 3 },
    );
    await expect(canvas.getByText("Live")).toBeVisible();
  },
};

export const MenuKeepsHoldStory: ThisStory = {
  name: "ListHold Menu Keeps Hold",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  render: (args) => <LiveListDemo onOpen={args.onOpen} />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await step("a menu opened from a row keeps the hold", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Actions for Row 2" }),
      );
      const snooze = await body.findByRole("menuitem", { name: "Snooze" });
      await userEvent.hover(snooze);
      feed(canvas, "Insert row");
      await wait(listHoldTimingsMs.release * 2);
      await expect(canvas.getByText("Held")).toBeVisible();
      await expect(
        canvas.getByRole("button", { name: "1 update" }),
      ).toBeVisible();
      await expect(rowLabels(canvas)).not.toContain("Open Row 4");
    });

    await step("pressing a row action flushes", async () => {
      await userEvent.click(body.getByRole("menuitem", { name: "Snooze" }));
      await waitFor(async () => {
        await expect(rowLabels(canvas)).toEqual([
          "Open Row 4",
          "Open Row 1",
          "Open Row 3",
        ]);
      });
    });
  },
};

export const SettleGuardStory: ThisStory = {
  name: "ListHold Settle Guard",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  render: (args) => <LiveListDemo onOpen={args.onOpen} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // Unheld: the insert applies at once and every row below moves.
    feed(canvas, "Insert row");
    await canvas.findByRole("button", { name: "Open Row 4" });
    await userEvent.click(canvas.getByRole("button", { name: "Open Row 1" }));
    await expect(args.onOpen).not.toHaveBeenCalled();

    await wait(listHoldTimingsMs.settle + 100);
    await userEvent.click(canvas.getByRole("button", { name: "Open Row 1" }));
    await expect(args.onOpen).toHaveBeenCalledWith("Row 1");
  },
};

export const NestedScopeStory: ThisStory = {
  name: "ListHold Nested Scope",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  render: (args) => <LiveListDemo nested onOpen={args.onOpen} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Open Row 1" }));
    feed(canvas, "Insert row");
    feed(canvas, "Insert task");
    await canvas.findByRole("button", { name: "2 updates" });
    await expect(canvas.getAllByText(/^\d+ updates?/)).toHaveLength(1);
    await expect(
      canvas.queryByRole("button", { name: "Open Task 4" }),
    ).toBeNull();
  },
};

export const ReducedMotionStory: ThisStory = {
  name: "ListHold Reduced Motion",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  render: (args) => (
    <ReducedMotionContext value>
      <LiveListDemo onOpen={args.onOpen} />
    </ReducedMotionContext>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Open Row 2" }));
    feed(canvas, "Insert row");
    feed(canvas, "Remove last row");
    await userEvent.click(
      await canvas.findByRole("button", { name: "2 updates" }),
    );
    await canvas.findByRole("button", { name: "Open Row 4" });
    // No fade under reduced motion: the removed row is dropped at once.
    await expect(canvas.queryByText("Row 3")).toBeNull();
    const animated = [...canvasElement.querySelectorAll("*")].filter(
      (element) => getComputedStyle(element).animationName !== "none",
    );
    await expect(animated).toEqual([]);
  },
};

// A notice the app places itself stays mounted at 0, so its first count is
// announced; its empty region is out of the flow and adds no gap.
export const NoticeAtZeroStory: ThisStory = {
  name: "ListHold Notice At Zero",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Count 0 between two rows">
        <View className="items-start gap-xs">
          <Text>Above</Text>
          <PendingUpdatesNotice
            count={0}
            urgent={0}
            label="No update"
            onApply={fn()}
          />
          <Text>Below</Text>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("status");
    await expect(region).toBeEmptyDOMElement();
    await expect(getComputedStyle(region).position).toBe("absolute");
    const above = canvas.getByText("Above").getBoundingClientRect();
    const below = canvas.getByText("Below").getBoundingClientRect();
    const gap = Number.parseFloat(
      getComputedStyle(region.parentElement ?? region).rowGap,
    );
    await expect(below.top - above.bottom).toBe(gap);
  },
};
