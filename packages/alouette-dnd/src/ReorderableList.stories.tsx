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
  initialItems = ["Welcome", "Menu of the day", "Weather"],
  removable = false,
  onReorder,
  ...props
}: DemoListProps): ReactNode {
  const [items, setItems] = useState(initialItems);

  return (
    <ReorderableList
      aria-label="Pages"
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

function FoodField({ name }: { name: string }): ReactNode {
  const [value, setValue] = useState(name);
  return (
    <InputText
      aria-label={`Name of ${name}`}
      value={value}
      onChangeText={setValue}
    />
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
  },
} satisfies Meta<typeof ReorderableList>;

export const ReorderableListPreviewStory: ThisStory = {
  name: "ReorderableList Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { withMoveButtons: true },
  render: ({ withMoveButtons }) => (
    <DemoList removable withMoveButtons={withMoveButtons} />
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
            initialItems={["Welcome"]}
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
              "The very long title of a page nobody shortened, wrapping under itself",
              "Averyveryverylongtitlewithoutanyspacetobreakiton",
              "Weather",
            ]}
          />
          <DemoCol
            title="fields"
            withMoveButtons={false}
            initialItems={["Coriander", "Peanuts", "Oysters"]}
            render={({ item }) => <FoodField name={item} />}
          />
          <DemoCol
            removable
            title="something under a row"
            renderBelow={({ item }) =>
              item === "Menu of the day" ? (
                <WarningMessage variant="flat">
                  This page asks for a code before it shows.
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
        <Box className="surface bg-highlight surface-sm">
          <DemoList
            removable
            withMoveButtons={false}
            initialItems={["Coriander", "Peanuts", "Oysters"]}
            render={({ item }) => <FoodField name={item} />}
          />
        </Box>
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

export const ReorderableListLiftedStory: ThisStory = {
  name: "ReorderableList Lifted row",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="A row picked up with the keyboard">
        <DemoCol removable title="lifted" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: /^Reorder Menu of the day/ }).focus();
    await userEvent.keyboard(" ");
    await expectLifted(
      canvas.getByRole("listitem", { name: "Menu of the day" }),
      true,
    );
  },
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
    const list = within(canvasElement).getByRole("list", { name: "Pages" });
    const button = (name: string): HTMLElement =>
      within(list).getByRole("button", { name });

    await expect(button("Move Welcome up, 1 of 3")).toBeDisabled();
    await expect(button("Move Weather down, 3 of 3")).toBeDisabled();

    // The focus follows the row, on the same button.
    await userEvent.click(button("Move Welcome down, 1 of 3"));
    await expect(args.onReorder).toHaveBeenLastCalledWith([
      "Menu of the day",
      "Welcome",
      "Weather",
    ]);
    await expect(button("Move Welcome down, 2 of 3")).toHaveFocus();

    // At the end, on the other one.
    await userEvent.keyboard("{Enter}");
    await expect(rowNames(list)).toEqual([
      "Menu of the day",
      "Weather",
      "Welcome",
    ]);
    await expect(button("Move Welcome up, 3 of 3")).toHaveFocus();

    // Removing goes to the row before, for want of one after.
    await userEvent.click(button("Remove Welcome"));
    await expect(button("Remove Weather")).toHaveFocus();
    await userEvent.click(button("Remove Menu of the day"));
    await expect(button("Remove Weather")).toHaveFocus();

    // Alone, a row cannot move.
    await expect(button("Reorder Weather, 1 of 1")).toBeDisabled();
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
    const list = canvas.getByRole("list", { name: "Pages" });
    const status = canvas.getByRole("status");
    const row = canvas.getByRole("listitem", { name: "Welcome" });

    await userEvent.tab();
    const handle = canvas.getByRole("button", {
      name: "Reorder Welcome, 1 of 3",
    });
    await expect(handle).toHaveFocus();
    await expect(handle).toHaveAccessibleDescription(/^Press Space to pick up/);

    await userEvent.keyboard(" ");
    await expectLifted(row, true);
    await waitFor(async () => {
      await expect(status).toHaveTextContent("Welcome picked up, 1 of 3");
    });
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(async () => {
      await expect(status).toHaveTextContent("Welcome, 2 of 3");
    });
    await expect(args.onReorder).not.toHaveBeenCalled();
    await userEvent.keyboard(" ");
    await waitFor(async () => {
      await expect(args.onReorder).toHaveBeenCalledTimes(1);
    });
    await expect(args.onReorder).toHaveBeenLastCalledWith([
      "Menu of the day",
      "Welcome",
      "Weather",
    ]);
    await expect(status).toHaveTextContent("Welcome dropped, 2 of 3");
    await expectLifted(row, false);
    await waitFor(async () => {
      await expect(
        canvas.getByRole("button", { name: "Reorder Welcome, 2 of 3" }),
      ).toHaveFocus();
    });
    await expect(rowNames(list)).toEqual([
      "Menu of the day",
      "Welcome",
      "Weather",
    ]);

    // Escape puts the row back.
    await userEvent.keyboard(" ");
    await expectLifted(row, true);
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(async () => {
      await expect(status).toHaveTextContent("Welcome, 3 of 3");
    });
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(status).toHaveTextContent(
        "Move cancelled, Welcome is back at 2 of 3",
      );
    });
    await expectLifted(row, false);
    await expect(rowNames(list)).toEqual([
      "Menu of the day",
      "Welcome",
      "Weather",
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
    const list = canvas.getByRole("list", { name: "Pages" });
    const row = canvas.getByRole("listitem", { name: "Welcome" });
    const handle = canvas.getByRole("button", { name: /^Reorder Welcome/ });
    const box = handle.getBoundingClientRect();
    const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const lastRow = canvas.getByRole("listitem", { name: "Weather" });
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
        "Welcome, 3 of 3",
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
      "Menu of the day",
      "Weather",
      "Welcome",
    ]);
    await expectLifted(row, false);
    await expect(rowNames(list)).toEqual([
      "Menu of the day",
      "Weather",
      "Welcome",
    ]);
  },
};

function ListInModal(): ReactNode {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button
        text="Edit the foods"
        onPress={() => {
          setVisible(true);
        }}
      />
      <Modal
        visible={visible}
        title="Foods"
        onClose={() => {
          setVisible(false);
        }}
      >
        <DemoList
          aria-label="Foods"
          initialItems={["Coriander", "Peanuts", "Oysters"]}
          render={({ item }) => <FoodField name={item} />}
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
      name: "Edit the foods",
    });
    await userEvent.click(trigger);
    // The dialog is active, and listens to Escape, once it took the focus.
    await waitFor(async () => {
      await expect(trigger).not.toHaveFocus();
    });
    const dialog = within(screen.getByRole("dialog"));
    const row = dialog.getByRole("listitem", { name: "Coriander" });

    dialog.getByRole("button", { name: /^Reorder Coriander/ }).focus();
    await userEvent.keyboard(" ");
    await expectLifted(row, true);
    // Above the dialog, which does not clip it.
    await expect(row.matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(async () => {
      await expect(dialog.getByRole("status")).toHaveTextContent(
        "Coriander, 2 of 3",
      );
    });

    // Escape cancels the drag, and leaves the dialog open.
    await userEvent.keyboard("{Escape}");
    await expectLifted(row, false);
    await expect(rowNames(dialog.getByRole("list"))).toEqual([
      "Coriander",
      "Peanuts",
      "Oysters",
    ]);
    await expect(dialog.getByRole("textbox", { name: "Name of Peanuts" })).toBe(
      dialog.getAllByRole("textbox")[1],
    );

    // The next one closes it.
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};
