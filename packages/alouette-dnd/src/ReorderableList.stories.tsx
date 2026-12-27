import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AccentScope,
  Badge,
  Box,
  Button,
  DensityScope,
  InputText,
  Modal,
  Story,
  StoryGrid,
  Text,
  View,
  WarningMessage,
} from "alouette";
import { type ReactNode, useState } from "react";
import { ReorderableList, type ReorderableListProps } from "./ReorderableList";

type ThisStory = StoryObj<typeof ReorderableList<string>>;

interface DemoListProps extends Partial<ReorderableListProps<string>> {
  initialItems?: readonly string[];
  removable?: boolean;
}

function DemoList({
  initialItems = ["First item", "Second item", "Third item"],
  removable = false,
  onReorder,
  ...props
}: DemoListProps): ReactNode {
  const [items, setItems] = useState(initialItems);

  return (
    <ReorderableList
      aria-label="Items"
      items={items}
      getKey={(item) => item}
      getLabel={(item) => item}
      render={({ item }) => <Text className="font-body-bold">{item}</Text>}
      onReorder={(reordered) => {
        setItems(reordered);
        onReorder?.(reordered);
      }}
      onRemove={
        removable
          ? (removed) => {
              setItems(items.filter((item) => item !== removed));
            }
          : undefined
      }
      {...props}
    />
  );
}

interface DemoColProps extends DemoListProps {
  title: string;
}

function DemoCol({ title, ...props }: DemoColProps): ReactNode {
  return (
    <StoryGrid.Col title={title}>
      <Box className="surface surface-sm w-[320px]">
        <DemoList {...props} />
      </Box>
    </StoryGrid.Col>
  );
}

function ItemField({ name }: { name: string }): ReactNode {
  const [value, setValue] = useState(name);
  return (
    <InputText
      aria-label={`Name of ${name}`}
      value={value}
      onChangeText={setValue}
    />
  );
}

function FieldsOnDialogGround(): ReactNode {
  return (
    <Box className="surface bg-highlight surface-sm">
      <DemoList
        removable
        withMoveButtons={false}
        withSeparators={false}
        initialItems={["First item", "Second item", "Third item"]}
        render={({ item }) => <ItemField name={item} />}
      />
    </Box>
  );
}

export default {
  title: "alouette-dnd/ReorderableList",
  component: ReorderableList,
  parameters: {
    componentSubtitle:
      "Rows the user puts in order: dragged by their handle on web, moved by buttons everywhere.",
  },
  argTypes: {
    withMoveButtons: { control: "boolean" },
    withSeparators: { control: "boolean" },
  },
} satisfies Meta<typeof ReorderableList>;

export const ReorderableListPreviewStory: ThisStory = {
  name: "ReorderableList Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { withMoveButtons: true, withSeparators: true },
  render: ({ withMoveButtons, withSeparators }) => (
    <Box className="surface surface-sm">
      <DemoList
        removable
        withMoveButtons={withMoveButtons}
        withSeparators={withSeparators}
      />
    </Box>
  ),
};

export const ReorderableListVariantsStory: ThisStory = {
  name: "ReorderableList Variants",
  render: () => (
    <Story>
      <Story.Section title="Controls">
        <StoryGrid.Row flexWrap>
          <DemoCol title="move buttons" />
          <DemoCol removable title="move and remove buttons" />
          <DemoCol title="handle only, on web" withMoveButtons={false} />
          <DemoCol
            removable
            title="handle and remove button"
            withMoveButtons={false}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Number of rows">
        <StoryGrid.Row flexWrap>
          <DemoCol
            removable
            title="one row, which cannot move"
            initialItems={["First item"]}
          />
          <DemoCol removable title="two rows" initialItems={["A", "B"]} />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Content">
        <StoryGrid.Row flexWrap>
          <DemoCol
            removable
            title="a long label"
            initialItems={[
              "The very long label of an item nobody shortened, wrapping under itself",
              "Averyveryverylonglabelwithoutanyspacetobreakiton",
              "Third item",
            ]}
          />
          <DemoCol
            title="fields, without separators"
            withMoveButtons={false}
            withSeparators={false}
            initialItems={["First item", "Second item", "Third item"]}
            render={({ item }) => <ItemField name={item} />}
          />
          <DemoCol
            removable
            title="something under a row"
            renderBelow={({ item }) =>
              item === "Second item" ? (
                <WarningMessage variant="flat">
                  This item needs your attention.
                </WarningMessage>
              ) : null
            }
          />
          <DemoCol
            title="the position of a row"
            render={({ item, index }) => (
              <View className="flex-row items-center gap-xs">
                <Badge size="sm" accent="neutral">
                  {String(index + 1)}
                </Badge>
                <Text className="shrink">{item}</Text>
              </View>
            )}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Accent and density">
        <StoryGrid.Row flexWrap>
          <AccentScope accent="info">
            <DemoCol removable title="on an accented surface" />
          </AccentScope>
          <DensityScope density="compact">
            <DemoCol removable title="compact" />
          </DensityScope>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="On the ground of a dialog">
        <FieldsOnDialogGround />
      </Story.Section>
    </Story>
  ),
};

function rowNames(container: HTMLElement): (string | null)[] {
  return within(container)
    .getAllByRole("listitem")
    .map((row) => row.getAttribute("aria-label"));
}

/** The row is lifted, or back in its place once the drop animation is over. */
async function expectLifted(row: HTMLElement, lifted: boolean): Promise<void> {
  await waitFor(async () => {
    await expect("dndDragging" in row.dataset).toBe(lifted);
  });
}

/** `Story` renders the light mode, then the dark one: one row is lifted at a time. */
async function liftSecondRow(
  canvasElement: HTMLElement,
  mode: "dark" | "light",
): Promise<void> {
  const list =
    within(canvasElement).getAllByRole("list")[mode === "light" ? 0 : 1]!;
  const row = within(list).getAllByRole("listitem")[1]!;
  within(row)
    .getByRole("button", { name: /^Reorder / })
    .focus();
  await userEvent.keyboard(" ");
  await expectLifted(row, true);
}

export const ReorderableListLiftedStory: ThisStory = {
  name: "ReorderableList Lifted in a card",
  render: () => (
    <Story>
      <DemoCol removable title="lifted in light mode" />
    </Story>
  ),
  play: ({ canvasElement }) => liftSecondRow(canvasElement, "light"),
};

export const ReorderableListLiftedDarkStory: ThisStory = {
  name: "ReorderableList Lifted in a card, dark",
  render: () => (
    <Story>
      <DemoCol removable title="lifted in dark mode" />
    </Story>
  ),
  play: ({ canvasElement }) => liftSecondRow(canvasElement, "dark"),
};

export const ReorderableListLiftedFieldStory: ThisStory = {
  name: "ReorderableList Lifted in a dialog",
  render: () => (
    <Story>
      <FieldsOnDialogGround />
    </Story>
  ),
  play: ({ canvasElement }) => liftSecondRow(canvasElement, "light"),
};

export const ReorderableListLiftedFieldDarkStory: ThisStory = {
  name: "ReorderableList Lifted in a dialog, dark",
  render: () => (
    <Story>
      <FieldsOnDialogGround />
    </Story>
  ),
  play: ({ canvasElement }) => liftSecondRow(canvasElement, "dark"),
};

export const ReorderableListButtonsTests: ThisStory = {
  name: "ReorderableList Buttons Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onReorder: fn() },
  render: ({ onReorder }) => (
    <Story noDarkMode>
      <DemoList removable onReorder={onReorder} />
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const list = within(canvasElement).getByRole("list", { name: "Items" });
    const button = (name: string): HTMLElement =>
      within(list).getByRole("button", { name });

    await expect(button("Move First item up, 1 of 3")).toBeDisabled();
    await expect(button("Move Third item down, 3 of 3")).toBeDisabled();

    // The focus follows the row, on the same button.
    await userEvent.click(button("Move First item down, 1 of 3"));
    await expect(args.onReorder).toHaveBeenLastCalledWith([
      "Second item",
      "First item",
      "Third item",
    ]);
    await expect(button("Move First item down, 2 of 3")).toHaveFocus();

    // At the end, on the other one.
    await userEvent.keyboard("{Enter}");
    await expect(rowNames(list)).toEqual([
      "Second item",
      "Third item",
      "First item",
    ]);
    await expect(button("Move First item up, 3 of 3")).toHaveFocus();

    // Removing goes to the row before, for want of one after.
    await userEvent.click(button("Remove First item"));
    await expect(button("Remove Third item")).toHaveFocus();
    await userEvent.click(button("Remove Second item"));
    await expect(button("Remove Third item")).toHaveFocus();

    // Alone, a row cannot move.
    await expect(button("Reorder Third item, 1 of 1")).toBeDisabled();
  },
};

export const ReorderableListKeyboardTests: ThisStory = {
  name: "ReorderableList Keyboard Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onReorder: fn() },
  render: ({ onReorder }) => (
    <Story noDarkMode>
      <DemoList onReorder={onReorder} />
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Items" });
    const status = canvas.getByRole("status");
    const row = canvas.getByRole("listitem", { name: "First item" });

    await userEvent.tab();
    const handle = canvas.getByRole("button", {
      name: "Reorder First item, 1 of 3",
    });
    await expect(handle).toHaveFocus();
    await expect(handle).toHaveAccessibleDescription(/^Press Space to pick up/);

    await userEvent.keyboard(" ");
    await expectLifted(row, true);
    await waitFor(async () => {
      await expect(status).toHaveTextContent("First item picked up, 1 of 3");
    });
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(async () => {
      await expect(status).toHaveTextContent("First item, 2 of 3");
    });
    await expect(args.onReorder).not.toHaveBeenCalled();
    await userEvent.keyboard(" ");
    await waitFor(async () => {
      await expect(args.onReorder).toHaveBeenCalledTimes(1);
    });
    await expect(args.onReorder).toHaveBeenLastCalledWith([
      "Second item",
      "First item",
      "Third item",
    ]);
    await expect(status).toHaveTextContent("First item dropped, 2 of 3");
    await expectLifted(row, false);
    await waitFor(async () => {
      await expect(
        canvas.getByRole("button", { name: "Reorder First item, 2 of 3" }),
      ).toHaveFocus();
    });
    await expect(rowNames(list)).toEqual([
      "Second item",
      "First item",
      "Third item",
    ]);

    // Escape puts the row back.
    await userEvent.keyboard(" ");
    await expectLifted(row, true);
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(async () => {
      await expect(status).toHaveTextContent("First item, 3 of 3");
    });
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(status).toHaveTextContent(
        "Move cancelled, First item is back at 2 of 3",
      );
    });
    await expectLifted(row, false);
    await expect(rowNames(list)).toEqual([
      "Second item",
      "First item",
      "Third item",
    ]);
    await expect(args.onReorder).toHaveBeenCalledTimes(1);
  },
};

function firePointer(
  type: "pointerdown" | "pointermove" | "pointerup",
  target: Element,
  { x, y }: { x: number; y: number },
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      composed: true,
      // The browser's own mouse, the only pointer a script can capture.
      pointerId: 1,
      pointerType: "mouse",
      isPrimary: true,
      button: type === "pointermove" ? -1 : 0,
      buttons: type === "pointerup" ? 0 : 1,
      clientX: x,
      clientY: y,
    }),
  );
}

export const ReorderableListPointerTests: ThisStory = {
  name: "ReorderableList Pointer Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onReorder: fn() },
  render: ({ onReorder }) => (
    <Story noDarkMode>
      <Box className="surface surface-sm">
        <DemoList onReorder={onReorder} />
      </Box>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Items" });
    const row = canvas.getByRole("listitem", { name: "First item" });
    const handle = canvas.getByRole("button", { name: /^Reorder First item/ });
    const box = handle.getBoundingClientRect();
    const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const lastRow = canvas.getByRole("listitem", { name: "Third item" });
    const distance =
      lastRow.getBoundingClientRect().bottom - row.getBoundingClientRect().top;

    // A press alone lifts nothing.
    firePointer("pointerdown", handle, start);
    firePointer("pointerup", handle, start);
    await expect(row).not.toHaveAttribute("data-dnd-dragging");

    firePointer("pointerdown", handle, start);
    firePointer("pointermove", handle, { ...start, y: start.y + 6 });
    await expectLifted(row, true);
    // It follows the pointer on the vertical axis only.
    const { left } = row.getBoundingClientRect();
    for (let step = 1; step <= 10; step += 1) {
      firePointer("pointermove", document.body, {
        x: start.x + step * 5,
        y: start.y + (distance * step) / 10,
      });
      await new Promise((resolve) => {
        setTimeout(resolve, 30);
      });
    }
    await expect(row.getBoundingClientRect().left).toBeCloseTo(left, 0);
    await waitFor(async () => {
      await expect(canvas.getByRole("status")).toHaveTextContent(
        "First item, 3 of 3",
      );
    });
    firePointer("pointerup", document.body, {
      x: start.x,
      y: start.y + distance,
    });
    await waitFor(async () => {
      await expect(args.onReorder).toHaveBeenCalledTimes(1);
    });
    await expect(args.onReorder).toHaveBeenLastCalledWith([
      "Second item",
      "Third item",
      "First item",
    ]);
    await expectLifted(row, false);
    await expect(rowNames(list)).toEqual([
      "Second item",
      "Third item",
      "First item",
    ]);
  },
};

function ListInModal(): ReactNode {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button
        text="Edit the items"
        onPress={() => {
          setVisible(true);
        }}
      />
      <Modal
        visible={visible}
        title="Items"
        onClose={() => {
          setVisible(false);
        }}
      >
        <DemoList
          aria-label="Items"
          initialItems={["First item", "Second item", "Third item"]}
          render={({ item }) => <ItemField name={item} />}
        />
      </Modal>
    </>
  );
}

export const ReorderableListModalTests: ThisStory = {
  name: "ReorderableList Modal Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <ListInModal />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", {
      name: "Edit the items",
    });
    await userEvent.click(trigger);
    // The dialog is active, and listens to Escape, once it took the focus.
    await waitFor(async () => {
      await expect(trigger).not.toHaveFocus();
    });
    const dialog = within(screen.getByRole("dialog"));
    const row = dialog.getByRole("listitem", { name: "First item" });

    dialog.getByRole("button", { name: /^Reorder First item/ }).focus();
    await userEvent.keyboard(" ");
    await expectLifted(row, true);
    // Above the dialog, which does not clip it.
    await expect(row.matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(async () => {
      await expect(dialog.getByRole("status")).toHaveTextContent(
        "First item, 2 of 3",
      );
    });

    // Escape cancels the drag, and leaves the dialog open.
    await userEvent.keyboard("{Escape}");
    await expectLifted(row, false);
    await expect(rowNames(dialog.getByRole("list"))).toEqual([
      "First item",
      "Second item",
      "Third item",
    ]);
    await expect(
      dialog.getByRole("textbox", { name: "Name of Second item" }),
    ).toBe(dialog.getAllByRole("textbox")[1]);

    // The next one closes it.
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};
