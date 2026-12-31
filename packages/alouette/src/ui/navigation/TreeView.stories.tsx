import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  FileDuotoneIcon,
  FileRegularIcon,
} from "alouette-icons/phosphor-icons/File";
import {
  FolderDuotoneIcon,
  FolderRegularIcon,
} from "alouette-icons/phosphor-icons/Folder";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { TreeItem, type TreeItemProps } from "./TreeItem";
import { TreeView, type TreeViewProps } from "./TreeView";

type ThisStory = StoryObj<typeof TreeView>;

export default {
  title: "alouette/Navigation/TreeView",
  component: TreeView,
  parameters: {
    componentSubtitle:
      "A hierarchy the user expands and collapses: folders and files, nested categories, an outline. TreeItem children nest in one another.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<TreeView
  aria-label="Files"
  defaultExpandedValues={["src"]}
  value={path}
  onValueChange={setPath}
>
  <TreeItem value="src" label="src" icon={<FolderRegularIcon />}>
    <TreeItem value="src/index.ts" label="index.ts" icon={<FileRegularIcon />} />
  </TreeItem>
  <TreeItem value="README.md" label="README.md" icon={<FileRegularIcon />} />
</TreeView>
~~~

- With a \`value\`, \`defaultValue\` or \`onValueChange\`, pressing a row selects it and its caret expands it. Without any, the tree only expands, and pressing the row does it
- One Tab stop on web: Up and Down move through the visible items, Right expands or goes to the first child, Left collapses or goes to the parent, Home and End go to the ends, Enter and Space press the row
- On native, a screen reader expands an item of a selectable tree through an action of its row, named by \`expandLabel\` and \`collapseLabel\``,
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
} satisfies Meta<typeof TreeView>;

interface TreeFrameProps {
  children: ReactNode;
}

function TreeFrame({ children }: TreeFrameProps): ReactNode {
  return <Box className="surface surface-xs w-[320px]">{children}</Box>;
}

function Folder(props: TreeItemProps): ReactNode {
  return (
    <TreeItem
      icon={<FolderRegularIcon />}
      activeIcon={<FolderDuotoneIcon />}
      {...props}
    />
  );
}

function File(props: TreeItemProps): ReactNode {
  return (
    <TreeItem
      icon={<FileRegularIcon />}
      activeIcon={<FileDuotoneIcon />}
      {...props}
    />
  );
}

/** Several items from one component, as an app splits its own tree. */
function ActionFiles(): ReactNode {
  return (
    <>
      <File value="Button.tsx" label="Button.tsx" />
      <File value="Menu.tsx" label="Menu.tsx" />
    </>
  );
}

type FileTreeProps = Omit<TreeViewProps, "children">;

function FileTree(props: FileTreeProps): ReactNode {
  return (
    <TreeView defaultExpandedValues={["src", "actions"]} {...props}>
      <Folder value="src" label="src">
        <Folder value="actions" label="actions">
          <ActionFiles />
        </Folder>
        <Folder value="containers" label="containers">
          <File value="Box.tsx" label="Box.tsx" />
        </Folder>
        <File value="index.ts" label="index.ts" />
      </Folder>
      <Folder disabled value="dist" label="dist">
        <File value="index.js" label="index.js" />
      </Folder>
      <File value="README.md" label="README.md" />
    </TreeView>
  );
}

function CategoryTree(props: FileTreeProps): ReactNode {
  return (
    <TreeView defaultExpandedValues={["birds", "larks"]} {...props}>
      <TreeItem value="birds" label="Birds">
        <TreeItem value="larks" label="Larks">
          <TreeItem value="skylark" label="Skylark" />
          <TreeItem value="woodlark" label="Woodlark" />
        </TreeItem>
        <TreeItem value="owls" label="Owls">
          <TreeItem value="barn-owl" label="Barn owl" />
        </TreeItem>
      </TreeItem>
      <TreeItem value="mammals" label="Mammals">
        <TreeItem value="fox" label="Red fox" />
      </TreeItem>
    </TreeView>
  );
}

function LongLabelTree(props: FileTreeProps): ReactNode {
  return (
    <TreeView
      defaultExpandedValues={["long-folder", "long-subfolder"]}
      defaultValue="long-file"
      {...props}
    >
      <Folder
        value="long-folder"
        label="A folder whose name is too long for the panel"
      >
        <Folder
          value="long-subfolder"
          label="A nested folder whose name is too long as well"
        >
          <File
            value="long-file"
            label="useControllableValueWithDefault.test.tsx"
          />
        </Folder>
      </Folder>
    </TreeView>
  );
}

export const PreviewTreeViewStory: ThisStory = {
  name: "TreeView Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <TreeFrame>
      <FileTree
        aria-label="Files"
        defaultValue="Button.tsx"
        disabled={args.disabled}
        accent={args.accent}
      />
    </TreeFrame>
  ),
};

export const VariantsTreeViewStory: ThisStory = {
  name: "TreeView Variants",
  render: () => (
    <Story>
      <Story.Section title="Nested">
        <TreeFrame>
          <FileTree aria-label="Nested" defaultValue="Button.tsx" />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Last item of a group selected">
        <TreeFrame>
          <FileTree aria-label="Last of a group" defaultValue="Menu.tsx" />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Parent selected, nothing expanded">
        <TreeFrame>
          <FileTree
            aria-label="Collapsed"
            defaultValue="src"
            defaultExpandedValues={[]}
          />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Flat">
        <TreeFrame>
          <TreeView aria-label="Flat" defaultValue="README.md">
            <File value="LICENSE" label="LICENSE" />
            <File value="README.md" label="README.md" />
          </TreeView>
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Without icons">
        <TreeFrame>
          <CategoryTree aria-label="Without icons" defaultValue="skylark" />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Without selection">
        <TreeFrame>
          <CategoryTree aria-label="Without selection" />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Without selection, with icons">
        <TreeFrame>
          <FileTree aria-label="Without selection, with icons" />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Long labels">
        <TreeFrame>
          <LongLabelTree aria-label="Long labels" />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Accent">
        <TreeFrame>
          <FileTree
            aria-label="Accent"
            accent="brand"
            defaultValue="Button.tsx"
          />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Active icon accent">
        <TreeFrame>
          <TreeView aria-label="Active icon accent" defaultValue="drafts">
            <Folder activeAccent="info" value="drafts" label="Drafts" />
            <Folder activeAccent="info" value="archive" label="Archive" />
          </TreeView>
        </TreeFrame>
      </Story.Section>

      <Story.Section title="Disabled">
        <TreeFrame>
          <FileTree disabled aria-label="Disabled" defaultValue="Button.tsx" />
        </TreeFrame>
      </Story.Section>

      <Story.Section title="On a lowered ground">
        <View className="w-[320px] bg-lowered p-m">
          <FileTree aria-label="Lowered" defaultValue="Button.tsx" />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <TreeFrame>
            <FileTree aria-label="Compact" defaultValue="Button.tsx" />
          </TreeFrame>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

/** The caret is hidden from assistive tech, which expands through the row. */
function caretOf(item: HTMLElement): HTMLElement {
  const caret = item.querySelector<HTMLElement>('[aria-hidden="true"]');
  if (!caret) throw new Error("expected a caret pressed on its own");
  return caret;
}

const onValueChange = fn();
const onExpandedValuesChange = fn();
const onItemPress = fn();

export const TestsTreeViewStory: ThisStory = {
  name: "TreeView Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Selectable">
        <TreeFrame>
          <FileTree
            aria-label="Selectable"
            defaultValue="Button.tsx"
            onValueChange={onValueChange}
            onExpandedValuesChange={onExpandedValuesChange}
          />
        </TreeFrame>
      </Story.Section>
      <Story.Section title="Long labels">
        <TreeFrame>
          <LongLabelTree aria-label="Long" />
        </TreeFrame>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <TreeFrame>
            <FileTree aria-label="Compact rows" />
          </TreeFrame>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onValueChange.mockClear();
    onExpandedValuesChange.mockClear();
    const canvas = within(canvasElement);
    const tree = within(canvas.getByRole("tree", { name: "Selectable" }));
    const item = (name: string): HTMLElement =>
      tree.getByRole("treeitem", { name });

    // Each item says where it stands, and only a parent has a state.
    await expect(item("src")).toHaveAttribute("aria-level", "1");
    await expect(item("src")).toHaveAttribute("aria-setsize", "3");
    await expect(item("src")).toHaveAttribute("aria-posinset", "1");
    await expect(item("src")).toHaveAttribute("aria-expanded", "true");
    await expect(item("containers")).toHaveAttribute("aria-level", "2");
    await expect(item("containers")).toHaveAttribute("aria-posinset", "2");
    await expect(item("containers")).toHaveAttribute("aria-setsize", "3");
    await expect(item("containers")).toHaveAttribute("aria-expanded", "false");
    // Rendered by one component, counted one by one.
    await expect(item("Menu.tsx")).toHaveAttribute("aria-level", "3");
    await expect(item("Menu.tsx")).toHaveAttribute("aria-posinset", "2");
    await expect(item("Menu.tsx")).toHaveAttribute("aria-setsize", "2");
    await expect(item("Menu.tsx")).not.toHaveAttribute("aria-expanded");
    await expect(item("Button.tsx")).toHaveAttribute("aria-selected", "true");
    await expect(item("Menu.tsx")).toHaveAttribute("aria-selected", "false");

    // A parent owns the group of its children.
    const ownedId = item("actions").getAttribute("aria-owns");
    const group = ownedId === null ? null : document.getElementById(ownedId);
    await expect(group).toHaveAttribute("role", "group");
    await expect(group).toContainElement(item("Menu.tsx"));
    await expect(tree.queryByRole("treeitem", { name: "Box.tsx" })).toBeNull();

    // One Tab stop, on the selected item.
    await userEvent.tab();
    await expect(item("Button.tsx")).toHaveFocus();
    await expect(getComputedStyle(item("Button.tsx")).outlineWidth).toBe("2px");
    await userEvent.tab({ shift: true });
    await expect(document.activeElement?.closest('[role="tree"]')).toBeNull();
    await userEvent.tab();

    // Up and Down follow the visible items across levels.
    await userEvent.keyboard("{ArrowDown}");
    await expect(item("Menu.tsx")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(item("containers")).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(item("Menu.tsx")).toHaveFocus();
    // Moving does not select.
    await expect(onValueChange).not.toHaveBeenCalled();

    // Left goes to the parent, then collapses it.
    await userEvent.keyboard("{ArrowLeft}");
    await expect(item("actions")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(item("actions")).toHaveAttribute("aria-expanded", "false");
    await expect(item("actions")).toHaveFocus();
    await expect(onExpandedValuesChange).toHaveBeenLastCalledWith(["src"]);
    // Out of the accessibility tree and of the arrows' way at once, while the
    // rows still animate out.
    await expect(tree.queryByRole("treeitem", { name: "Menu.tsx" })).toBeNull();
    await userEvent.keyboard("{ArrowDown}");
    await expect(item("containers")).toHaveFocus();
    await waitFor(() => expect(tree.queryByText("Menu.tsx")).toBeNull());

    // Right expands, then goes to the first child, and stops at a leaf.
    await userEvent.keyboard("{ArrowRight}");
    await expect(item("containers")).toHaveAttribute("aria-expanded", "true");
    await expect(item("containers")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(item("Box.tsx")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(item("Box.tsx")).toHaveFocus();

    // End and Home, and a disabled item is skipped.
    await userEvent.keyboard("{End}");
    await expect(item("README.md")).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(item("index.ts")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(item("src")).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(item("src")).toHaveFocus();

    // Enter and Space select, once each, without expanding.
    await userEvent.keyboard("{Enter}");
    await expect(item("src")).toHaveAttribute("aria-selected", "true");
    await expect(item("src")).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowDown} ");
    await expect(item("actions")).toHaveAttribute("aria-selected", "true");
    await expect(item("src")).toHaveAttribute("aria-selected", "false");
    await expect(onValueChange.mock.calls).toEqual([["src"], ["actions"]]);

    // A click on the row selects, a click on its caret expands and leaves the
    // focus on the row.
    await userEvent.click(item("index.ts"));
    await expect(item("index.ts")).toHaveAttribute("aria-selected", "true");
    await userEvent.click(caretOf(item("actions")));
    await expect(item("actions")).toHaveAttribute("aria-expanded", "true");
    await expect(item("actions")).toHaveAttribute("aria-selected", "false");
    await expect(item("index.ts")).toHaveAttribute("aria-selected", "true");
    await expect(item("actions")).toHaveFocus();
    await waitFor(() => expect(item("Button.tsx")).toBeVisible());

    // A disabled item is neither selected nor expanded.
    const dist = item("dist");
    await expect(dist).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(dist, { pointerEventsCheck: 0 });
    await expect(dist).toHaveAttribute("aria-selected", "false");
    await expect(dist).toHaveAttribute("aria-expanded", "false");

    // Every row is a full-width touch target, its caret one of its own, and a
    // level only moves the content.
    const { left, right } = item("src").getBoundingClientRect();
    for (const row of tree.getAllByRole("treeitem")) {
      const box = row.getBoundingClientRect();
      await expect(box.height).toBe(44);
      await expect(box.left).toBe(left);
      await expect(box.right).toBe(right);
    }
    const caretBox = caretOf(item("actions")).getBoundingClientRect();
    await expect(caretBox.width).toBe(44);
    await expect(caretBox.height).toBe(44);
    await expect(caretBox.left - left).toBe(20);
    const compact = within(canvas.getByRole("tree", { name: "Compact rows" }));
    for (const row of compact.getAllByRole("treeitem")) {
      await expect(row.getBoundingClientRect().height).toBe(36);
    }

    // A label too long for its row is cut on one line, inside the row.
    const long = within(canvas.getByRole("tree", { name: "Long" }));
    for (const row of long.getAllByRole("treeitem")) {
      const label = within(row).getByText(row.getAttribute("aria-label") ?? "");
      await expect(row.getBoundingClientRect().height).toBe(44);
      await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(
        row.getBoundingClientRect().right,
      );
    }

    // Ends on the keyboard focus, on a row that is not selected.
    await userEvent.keyboard("{Home}{ArrowDown}{ArrowDown}");
    await expect(item("Button.tsx")).toHaveFocus();
    await expect(getComputedStyle(item("Button.tsx")).outlineOffset).toBe(
      "-2px",
    );
  },
};

function ControlledTree(): ReactNode {
  const [expandedValues, setExpandedValues] = useState<string[]>([]);
  return (
    <View className="items-start gap-m">
      <Button
        accent="neutral"
        text="Expand all"
        onPress={() => {
          setExpandedValues(["birds", "larks", "owls", "mammals"]);
        }}
      />
      <TreeFrame>
        <CategoryTree
          aria-label="Expand only"
          expandedValues={expandedValues}
          onExpandedValuesChange={setExpandedValues}
        />
      </TreeFrame>
    </View>
  );
}

export const ExpandTestsTreeViewStory: ThisStory = {
  name: "TreeView Expand Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Without selection, controlled">
        <ControlledTree />
      </Story.Section>
      <Story.Section title="Item press">
        <TreeFrame>
          <TreeView aria-label="Item press" value="docs">
            <Folder value="docs" label="docs" onPress={onItemPress}>
              <File value="guide.md" label="guide.md" />
            </Folder>
          </TreeView>
        </TreeFrame>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onItemPress.mockClear();
    const canvas = within(canvasElement);
    const tree = within(canvas.getByRole("tree", { name: "Expand only" }));
    const birds = tree.getByRole("treeitem", { name: "Birds" });

    // Nothing to select, so nothing announces a selection, and the whole row
    // expands, by click and by key.
    await expect(birds).not.toHaveAttribute("aria-selected");
    await userEvent.click(birds);
    await expect(birds).toHaveAttribute("aria-expanded", "true");
    const larks = tree.getByRole("treeitem", { name: "Larks" });
    await expect(larks).toHaveAttribute("aria-setsize", "2");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(larks).toHaveFocus();
    await expect(larks).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(" ");
    await expect(larks).toHaveAttribute("aria-expanded", "false");

    // From outside, all levels at once.
    await userEvent.click(canvas.getByRole("button", { name: "Expand all" }));
    await expect(tree.getAllByRole("treeitem")).toHaveLength(8);
    // Pressing a leaf changes nothing.
    await userEvent.click(tree.getByRole("treeitem", { name: "Barn owl" }));
    await expect(tree.getAllByRole("treeitem")).toHaveLength(8);

    // An item's own press replaces the selection; the caret still expands.
    const docs = within(
      canvas.getByRole("tree", { name: "Item press" }),
    ).getByRole("treeitem", { name: "docs" });
    await userEvent.click(docs);
    await expect(onItemPress).toHaveBeenCalledTimes(1);
    await expect(docs).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(caretOf(docs));
    await expect(docs).toHaveAttribute("aria-expanded", "true");
    await expect(onItemPress).toHaveBeenCalledTimes(1);
  },
};
