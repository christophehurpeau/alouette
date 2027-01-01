import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AccentScope,
  Box,
  Button,
  DensityScope,
  Story,
  StoryGrid,
  View,
} from "alouette";
import { type ReactNode, StrictMode, useMemo, useState } from "react";
import { FileTree } from "./FileTree";
import type {
  FileTreeDecoration,
  FileTreeLabelProps,
  FileTreeProps,
} from "./fileTree.shared";

type ThisStory = StoryObj<typeof FileTree>;

const lineCounts = (added: number, deleted: number): FileTreeDecoration => ({
  parts: [
    { text: `+${String(added)}`, status: "added" },
    { text: " " },
    { text: `−${String(deleted)}`, status: "deleted" },
  ],
  label: `${String(added)} added, ${String(deleted)} removed`,
});

/** Files that changed, each with its status and what happened to it. */
const changes = {
  paths: [
    "packages/sdk/src/diff/types.ts",
    "packages/sdk/src/git/readBranchDiff.ts",
    "packages/ui/src/FileTree.tsx",
    "packages/ui/src/LegacyList.tsx",
    "packages/ui/src/MovedHere.test.tsx",
    "assets/logo.png",
    "dist/index.js",
    "notes.md",
    "README.md",
  ],
  statuses: {
    "packages/sdk/src/diff/types.ts": "modified",
    "packages/sdk/src/git/readBranchDiff.ts": "modified",
    "packages/ui/src/FileTree.tsx": "added",
    "packages/ui/src/LegacyList.tsx": "deleted",
    "packages/ui/src/MovedHere.test.tsx": "renamed",
    "assets/logo.png": "added",
    "dist/index.js": "ignored",
    "notes.md": "untracked",
  },
  decorations: {
    "packages/sdk/src/diff/types.ts": lineCounts(32, 0),
    "packages/sdk/src/git/readBranchDiff.ts": lineCounts(186, 24),
    "packages/ui/src/FileTree.tsx": lineCounts(190, 0),
    "packages/ui/src/LegacyList.tsx": lineCounts(0, 88),
    "assets/logo.png": { parts: [{ text: "binary" }] },
  },
} satisfies Pick<FileTreeProps, "decorations" | "paths" | "statuses">;

/** Folders ending together, before a folder and before a file. */
const nestedPaths = [
  "app/api/client.ts",
  "app/home/Header.tsx",
  "docs/guide.md",
  "docs/setup.md",
  "src/core/theme/colors.ts",
  "src/core/theme/spacing.ts",
  "src/ui/actions/Button.tsx",
  "src/ui/actions/IconButton.tsx",
  "src/ui/inputs/InputText.tsx",
  "src/ui/inputs/Select.tsx",
  "src/ui/index.ts",
  "src/index.ts",
  "package.json",
  "README.md",
];

interface DemoTreeProps extends Partial<
  Omit<FileTreeLabelProps, "aria-labelledby">
> {
  initialPath?: string | null;
}

function DemoTree({
  initialPath = null,
  onSelect,
  ...props
}: DemoTreeProps): ReactNode {
  const [selectedPath, setSelectedPath] = useState(initialPath);
  return (
    <FileTree
      aria-label="Files"
      paths={changes.paths}
      selectedPath={selectedPath}
      onSelect={(path) => {
        setSelectedPath(path);
        onSelect?.(path);
      }}
      {...props}
    />
  );
}

interface DemoColProps extends DemoTreeProps {
  title: string;
  /** Its height. */
  frameClassName?: string;
}

function DemoCol({
  title,
  frameClassName = "h-[360px]",
  ...props
}: DemoColProps): ReactNode {
  return (
    <StoryGrid.Col title={title}>
      <Box className={`surface surface-sm w-[320px] ${frameClassName}`}>
        <DemoTree {...props} />
      </Box>
    </StoryGrid.Col>
  );
}

/** The tree is in a shadow root, which the queries do not enter by themselves. */
const findTree = async (
  canvasElement: HTMLElement,
  name = "Files",
): Promise<HTMLElement> => {
  const group = await within(canvasElement).findByRole("group", { name });
  return waitFor(() => {
    const found = [...group.querySelectorAll("*")]
      .map(({ shadowRoot }) =>
        shadowRoot?.querySelector<HTMLElement>("[role=tree]"),
      )
      .find(Boolean);
    if (!found) throw new Error("The tree is not rendered yet");
    return found;
  });
};

const getSelectedPaths = (tree: HTMLElement): (string | undefined)[] =>
  within(tree)
    .queryAllByRole("treeitem", { selected: true })
    .map((row) => row.dataset.itemPath);

export default {
  title: "alouette-file-tree/FileTree",
  component: FileTree,
  parameters: {
    componentSubtitle:
      "Files by folder, searchable, each with its git state. A flat list on native.",
  },
  argTypes: {
    initialExpansion: { control: "select", options: ["open", "closed"] },
    withSearch: { control: "boolean" },
  },
} satisfies Meta<typeof FileTree>;

export const FileTreePreviewStory: ThisStory = {
  name: "FileTree Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { initialExpansion: "open", withSearch: true },
  render: ({ initialExpansion, withSearch }) => (
    <Box className="surface surface-sm h-[360px]">
      <DemoTree
        {...changes}
        key={initialExpansion}
        initialExpansion={initialExpansion}
        withSearch={withSearch}
      />
    </Box>
  ),
};

export const FileTreeVariantsStory: ThisStory = {
  name: "FileTree Variants",
  render: () => (
    <Story>
      <Story.Section title="Files">
        <StoryGrid.Row flexWrap>
          <DemoCol title="paths alone" />
          <DemoCol title="without search" withSearch={false} />
          <DemoCol withSearchShortcut title="with the search shortcut" />
          <DemoCol
            title="a file selected"
            initialPath="packages/ui/src/FileTree.tsx"
          />
          <DemoCol
            title="statuses"
            statuses={changes.statuses}
            initialPath="packages/sdk/src/diff/types.ts"
          />
          <DemoCol title="statuses and decorations" {...changes} />
          <DemoCol
            title="files with nothing to open"
            {...changes}
            disabledPaths={["assets/logo.png", "dist/index.js"]}
          />
          <DemoCol
            title="nothing to open, selected"
            {...changes}
            disabledPaths={["assets/logo.png"]}
            initialPath="assets/logo.png"
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Folders in folders">
        <StoryGrid.Row flexWrap>
          <DensityScope density="comfortable">
            <DemoCol
              title="comfortable"
              withSearch={false}
              frameClassName="h-[690px]"
              paths={nestedPaths}
              initialPath="src/ui/inputs/InputText.tsx"
            />
          </DensityScope>
          <DensityScope density="compact">
            <DemoCol
              title="compact"
              withSearch={false}
              frameClassName="h-[690px]"
              paths={nestedPaths}
              initialPath="src/ui/inputs/InputText.tsx"
            />
          </DensityScope>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Folders closed at first">
        <StoryGrid.Row flexWrap>
          <DemoCol
            title="nothing selected"
            initialExpansion="closed"
            statuses={changes.statuses}
          />
          <DemoCol
            title="a file selected, its folders open"
            initialExpansion="closed"
            initialPath="packages/ui/src/FileTree.tsx"
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Colors of the statuses">
        <StoryGrid.Row flexWrap>
          <DemoCol
            title="replaced"
            {...changes}
            statusColors={{ added: "#2f81f7", modified: "#bf8700" }}
          />
          <StoryGrid.Col title="on an accented surface">
            <AccentScope accent="info">
              <Box className="surface surface-sm h-[360px] w-[320px]">
                <DemoTree {...changes} initialPath="README.md" />
              </Box>
            </AccentScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Density">
        <StoryGrid.Row flexWrap>
          <DensityScope density="comfortable">
            <DemoCol title="comfortable" {...changes} />
          </DensityScope>
          <DensityScope density="compact">
            <DemoCol title="compact" {...changes} />
          </DensityScope>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Content">
        <StoryGrid.Row flexWrap>
          <DemoCol
            title="long names"
            initialPath="packages/a-package-with-a-very-long-name/src/aFileWithAVeryLongNameNobodyShortened.ts"
            paths={[
              "packages/a-package-with-a-very-long-name/src/aFileWithAVeryLongNameNobodyShortened.ts",
              "aFileWithAVeryLongNameAtTheRootOfTheRepository.config.ts",
            ]}
            statuses={{
              "aFileWithAVeryLongNameAtTheRootOfTheRepository.config.ts":
                "modified",
            }}
            decorations={{
              "aFileWithAVeryLongNameAtTheRootOfTheRepository.config.ts":
                lineCounts(1204, 987),
            }}
          />
          <DemoCol
            title="400 files"
            paths={Array.from(
              { length: 400 },
              (_, index) =>
                `packages/package-${String(index % 8)}/src/module${String(index)}.ts`,
            )}
          />
          <DemoCol title="no file" paths={[]} />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="A list, for a file replaced by a folder of its name">
        <StoryGrid.Row flexWrap>
          <DemoCol
            title="each status"
            {...changes}
            paths={["bin/cli", "bin/cli/index.ts", ...changes.paths]}
            initialPath="packages/ui/src/FileTree.tsx"
          />
          <DemoCol
            title="files with nothing to open"
            {...changes}
            paths={["assets/logo.png", "bin/cli", "bin/cli/index.ts"]}
            disabledPaths={["assets/logo.png"]}
          />
          <DemoCol
            title="long names"
            paths={[
              "bin",
              "bin/aFileWithAVeryLongNameNobodyShortened.config.ts",
              "packages/a-package-with-a-very-long-name/src/index.ts",
            ]}
            decorations={{
              "bin/aFileWithAVeryLongNameNobodyShortened.config.ts": lineCounts(
                1204,
                987,
              ),
            }}
          />
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
  // The tree is loaded on demand: a snapshot waits for it.
  play: async ({ canvas }) => {
    await waitFor(
      () => expect(canvas.queryAllByRole("progressbar")).toHaveLength(0),
      { timeout: 5000 },
    );
  },
};

export const FileTreeSearchVariantsStory: ThisStory = {
  name: "FileTree Search Variants",
  render: () => (
    <Story>
      <Story.Section title="Results, the first one highlighted">
        <DemoCol title="diff" aria-label="Results" {...changes} />
      </Story.Section>
      <Story.Section title="Results, nothing to open in the first one">
        <DemoCol
          title="diff"
          aria-label="Results"
          {...changes}
          disabledPaths={["packages/sdk/src/diff/types.ts"]}
        />
      </Story.Section>
      <Story.Section title="No result">
        <StoryGrid.Row flexWrap>
          <DemoCol title="in English" aria-label="No result" {...changes} />
          <DemoCol
            title="translated"
            aria-label="No result"
            {...changes}
            labels={{ search: "Rechercher", noResult: "Aucun résultat" }}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="A row focused with the keyboard">
        <DemoCol
          title="in one of the modes"
          aria-label="Focused"
          {...changes}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvas }) => {
    await waitFor(
      () => expect(canvas.queryAllByRole("progressbar")).toHaveLength(0),
      { timeout: 5000 },
    );
    const getSearches = (name: string): HTMLElement[] =>
      canvas
        .getAllByRole("group", { name })
        .map((group) => within(group).getByRole("searchbox"));
    for (const search of getSearches("Results")) {
      await userEvent.type(search, "diff");
    }
    for (const search of getSearches("No result")) {
      await userEvent.type(search, "zzz");
    }
    const [search] = getSearches("Focused");
    await userEvent.click(search!);
    await userEvent.keyboard("{ArrowDown}");
    await expect(search).not.toHaveFocus();
  },
};

export const FileTreeSelectionTestsStory: ThisStory = {
  name: "FileTree Selection Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn() },
  render: ({ onSelect }) => (
    <Story noDarkMode>
      <Story.Section title="Selection">
        <View className="h-[600px]">
          <DemoTree {...changes} initialPath="README.md" onSelect={onSelect} />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const treeElement = await findTree(canvasElement);
    const tree = within(treeElement);
    await waitFor(() =>
      expect(getSelectedPaths(treeElement)).toEqual(["README.md"]),
    );

    // The state and the decoration are read with the name.
    const file = tree.getByRole("treeitem", {
      name: /FileTree\.tsx.*190 added/,
    });
    await expect(file).toHaveAccessibleName(/Added/);

    await userEvent.click(file);
    await expect(args.onSelect).toHaveBeenCalledExactlyOnceWith(
      "packages/ui/src/FileTree.tsx",
    );
    await waitFor(() =>
      expect(getSelectedPaths(treeElement)).toEqual([
        "packages/ui/src/FileTree.tsx",
      ]),
    );

    // Shift extends no selection: it opens the file pressed, above or below.
    const above = tree.getByRole("treeitem", { name: /types\.ts/ });
    await userEvent.keyboard("{Shift>}");
    await userEvent.click(above);
    await userEvent.keyboard("{/Shift}");
    await waitFor(() =>
      expect(getSelectedPaths(treeElement)).toEqual([
        "packages/sdk/src/diff/types.ts",
      ]),
    );
    await userEvent.click(file);
    await waitFor(() => expect(args.onSelect).toHaveBeenCalledTimes(3));

    // The folder of the selected file closes, and is not selected in its place.
    const folder = tree.getByRole("treeitem", { name: /ui.*src/ });
    await userEvent.click(folder);
    await waitFor(() =>
      expect(folder).toHaveAttribute("aria-expanded", "false"),
    );
    await expect(folder).toHaveAttribute("aria-selected", "false");
    await expect(args.onSelect).toHaveBeenCalledTimes(3);
  },
};

export const FileTreeSelectedPressTestsStory: ThisStory = {
  name: "FileTree Selected Press Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn(), onSelectedPress: fn() },
  render: ({ onSelect, onSelectedPress }) => (
    <Story noDarkMode>
      <Story.Section title="Selected file pressed again">
        <View className="h-[600px]">
          <DemoTree
            {...changes}
            initialPath="README.md"
            onSelect={onSelect}
            onSelectedPress={onSelectedPress}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const tree = within(await findTree(canvasElement));
    const search = canvas.getByRole("searchbox");

    await userEvent.click(
      await tree.findByRole("treeitem", { name: /README/, selected: true }),
    );
    await expect(args.onSelectedPress).toHaveBeenCalledExactlyOnceWith(
      "README.md",
    );
    await expect(args.onSelect).not.toHaveBeenCalled();

    // The press that selects a file is not also one on the file selected.
    await userEvent.click(tree.getByRole("treeitem", { name: /notes\.md/ }));
    const file = await tree.findByRole("treeitem", {
      name: /notes\.md/,
      selected: true,
    });
    await expect(args.onSelect).toHaveBeenCalledExactlyOnceWith("notes.md");
    await expect(args.onSelectedPress).toHaveBeenCalledTimes(1);

    // Once each, with a modifier or with the keyboard.
    await userEvent.keyboard("{Shift>}");
    await userEvent.click(file);
    await userEvent.keyboard("{/Shift}{Control>}");
    await userEvent.click(file);
    await userEvent.keyboard("{/Control}{Enter}");
    await expect(args.onSelectedPress).toHaveBeenCalledTimes(4);

    // Enter in the search field, then on the result itself.
    await userEvent.type(search, "notes");
    await waitFor(() =>
      expect(tree.queryByRole("treeitem", { name: /README/ })).toBeNull(),
    );
    await userEvent.keyboard("{Enter}");
    await expect(args.onSelectedPress).toHaveBeenCalledTimes(5);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onSelectedPress).toHaveBeenCalledTimes(6);
    await expect(args.onSelectedPress).toHaveBeenLastCalledWith("notes.md");

    // A folder is not a file to show.
    await userEvent.keyboard("{Escape}");
    await userEvent.click(
      await tree.findByRole("treeitem", { name: /^assets/ }),
    );
    await expect(args.onSelectedPress).toHaveBeenCalledTimes(6);
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
  },
};

function DisabledFilesTree({
  onSelect,
  onSelectedPress,
}: Pick<FileTreeProps, "onSelect" | "onSelectedPress">): ReactNode {
  const [hasMore, setHasMore] = useState(false);
  return (
    <View className="h-[600px] gap-m">
      <Button
        text="Disable more"
        onPress={() => {
          setHasMore(true);
        }}
      />
      <DemoTree
        {...changes}
        disabledPaths={
          hasMore ? ["notes.md"] : ["assets/logo.png", "README.md"]
        }
        initialPath="README.md"
        onSelect={onSelect}
        onSelectedPress={onSelectedPress}
      />
    </View>
  );
}

export const FileTreeDisabledTestsStory: ThisStory = {
  name: "FileTree Disabled Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn(), onSelectedPress: fn() },
  render: ({ onSelect, onSelectedPress }) => (
    <Story noDarkMode>
      <Story.Section title="Files with nothing to open">
        <DisabledFilesTree
          onSelect={onSelect}
          onSelectedPress={onSelectedPress}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const treeElement = await findTree(canvasElement);
    const tree = within(treeElement);
    const getRow = (name: RegExp): HTMLElement =>
      tree.getByRole("treeitem", { name });
    await waitFor(() =>
      expect(getRow(/logo\.png/)).toHaveAttribute("aria-disabled", "true"),
    );
    await expect(getRow(/logo\.png/)).toHaveStyle({ opacity: "0.7" });
    await expect(getRow(/notes\.md/)).not.toHaveAttribute("aria-disabled");

    // Neither pressed, nor pressed again when it is the file shown.
    await userEvent.click(getRow(/logo\.png/));
    await userEvent.click(getRow(/README/));
    await expect(getSelectedPaths(treeElement)).toEqual(["README.md"]);

    // The arrow keys reach it, and Enter opens nothing.
    await userEvent.click(getRow(/^assets/));
    await userEvent.click(getRow(/^assets/));
    await userEvent.keyboard("{ArrowDown}");
    await expect((treeElement.getRootNode() as ShadowRoot).activeElement).toBe(
      getRow(/logo\.png/),
    );
    await userEvent.keyboard("{Enter}");
    await expect(args.onSelect).not.toHaveBeenCalled();
    await expect(args.onSelectedPress).not.toHaveBeenCalled();

    // Enter in the search field opens the first result that opens.
    const search = canvas.getByRole("searchbox");
    await userEvent.type(search, "logo");
    await waitFor(() =>
      expect(tree.queryByRole("treeitem", { name: /README/ })).toBeNull(),
    );
    await userEvent.keyboard("{Enter}");
    await expect(args.onSelect).not.toHaveBeenCalled();
    await userEvent.clear(search);

    // The files change: so do the rows.
    await userEvent.click(canvas.getByRole("button", { name: "Disable more" }));
    await waitFor(() =>
      expect(getRow(/notes\.md/)).toHaveAttribute("aria-disabled", "true"),
    );
    await expect(getRow(/logo\.png/)).not.toHaveAttribute("aria-disabled");
    await userEvent.click(getRow(/logo\.png/));
    await waitFor(() =>
      expect(args.onSelect).toHaveBeenCalledExactlyOnceWith("assets/logo.png"),
    );
  },
};

export const FileTreeRefusedSelectionTestsStory: ThisStory = {
  name: "FileTree Refused Selection Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn() },
  render: ({ onSelect }) => (
    <Story noDarkMode>
      <Story.Section title="Refused selection">
        <View className="h-[600px]">
          <FileTree
            aria-label="Files"
            paths={changes.paths}
            selectedPath="notes.md"
            onSelect={onSelect}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const treeElement = await findTree(canvasElement);
    const file = await within(treeElement).findByRole("treeitem", {
      name: /README\.md/,
    });
    // The app keeps its file: the selection stays on it, and a press asks again.
    await userEvent.click(file);
    await userEvent.click(file);
    await waitFor(() => expect(args.onSelect).toHaveBeenCalledTimes(2));
    await expect(getSelectedPaths(treeElement)).toEqual(["notes.md"]);
  },
};

export const FileTreeUncontrolledTestsStory: ThisStory = {
  name: "FileTree Without Selection Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn() },
  render: ({ onSelect }) => (
    <Story noDarkMode>
      <Story.Section title="Without selection">
        <View className="h-[600px]">
          <FileTree
            aria-label="Files"
            paths={changes.paths}
            onSelect={onSelect}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const treeElement = await findTree(canvasElement);
    const tree = within(treeElement);
    const file = await tree.findByRole("treeitem", { name: /README\.md/ });
    await userEvent.click(file);
    await userEvent.click(file);
    await expect(args.onSelect).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(getSelectedPaths(treeElement)).toEqual([]));
  },
};

export const FileTreeRevealTestsStory: ThisStory = {
  name: "FileTree Reveal Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Reveal">
        <View className="h-[240px] w-[320px]">
          <DemoTree
            {...changes}
            initialPath="packages/sdk/src/git/readBranchDiff.ts"
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const tree = within(await findTree(canvasElement));
    const group = within(canvasElement).getByRole("group", { name: "Files" });
    // At the mount already, the whole row of the file shown is in view.
    await waitFor(async () => {
      const row = tree.getByRole("treeitem", { selected: true });
      const frame = group.getBoundingClientRect();
      const { top, bottom } = row.getBoundingClientRect();
      await expect(top).toBeGreaterThanOrEqual(frame.top);
      await expect(bottom).toBeLessThanOrEqual(frame.bottom + 0.5);
    });
    // Its name is cut before its line counts.
    const counts = tree.getByTitle("186 added, 24 removed");
    await expect(counts.textContent).toBe("+186 −24");
    await expect(counts.scrollWidth).toBeLessThanOrEqual(counts.clientWidth);
  },
};

export const FileTreeSpacingTestsStory: ThisStory = {
  name: "FileTree Spacing Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Spacing">
        <View className="h-[240px] w-[320px]">
          <DemoTree withSearch={false} paths={nestedPaths} />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const treeElement = await findTree(canvasElement);
    const tree = within(treeElement);
    const getGap = (above: RegExp, below: RegExp): number =>
      tree.getByRole("treeitem", { name: below }).getBoundingClientRect().top -
      tree.getByRole("treeitem", { name: above }).getBoundingClientRect()
        .bottom;
    await tree.findByRole("treeitem", { name: /setup\.md/ });
    await expect(getGap(/^docs/, /guide\.md/)).toBeCloseTo(0);
    await expect(getGap(/guide\.md/, /setup\.md/)).toBeCloseTo(2);
    // `xxs` over a folder, however many end there: `docs` follows two.
    await expect(getGap(/setup\.md/, /^src/)).toBeCloseTo(4);
    await expect(getGap(/Header\.tsx/, /^docs/)).toBeCloseTo(4);

    // A row reached with the keyboard is never cut, down then back up.
    const frame = treeElement.getBoundingClientRect();
    await userEvent.click(tree.getByRole("treeitem", { name: /^docs/ }));
    await userEvent.click(tree.getByRole("treeitem", { name: /^docs/ }));
    for (const key of [
      ...Array.from({ length: 16 }, () => "{ArrowDown}"),
      ...Array.from({ length: 16 }, () => "{ArrowUp}"),
    ]) {
      await userEvent.keyboard(key);
      await waitFor(async () => {
        const row = (treeElement.getRootNode() as ShadowRoot).activeElement;
        const { top, bottom } = row!.getBoundingClientRect();
        await expect(top).toBeGreaterThanOrEqual(frame.top - 0.5);
        await expect(bottom).toBeLessThanOrEqual(frame.bottom + 0.5);
      });
    }
  },
};

const getScroller = (row: HTMLElement): HTMLElement => {
  for (let parent = row.parentElement; parent; parent = parent.parentElement) {
    if (/auto|scroll/u.test(getComputedStyle(parent).overflowY)) return parent;
  }
  throw new Error("The row is in no scroller");
};

/** All of the row, within what scrolls: the search field is above it. */
const expectInView = async (row: HTMLElement): Promise<void> => {
  const frame = getScroller(row).getBoundingClientRect();
  const { top, bottom } = row.getBoundingClientRect();
  await expect(top).toBeGreaterThanOrEqual(frame.top - 0.5);
  await expect(bottom).toBeLessThanOrEqual(frame.bottom + 0.5);
};

interface FarFilesProps {
  /** `src` is then a file too, which only a list can show. */
  asList?: boolean;
  /** Keeps its file whatever is pressed. */
  refusing?: boolean;
}

function FarFiles({
  asList = false,
  refusing = false,
}: FarFilesProps): ReactNode {
  const [selectedPath, setSelectedPath] = useState("src/file150.ts");
  const paths = useMemo(
    () => [
      ...(asList ? ["src"] : []),
      ...Array.from(
        { length: 200 },
        (_, index) => `src/file${String(index).padStart(3, "0")}.ts`,
      ),
    ],
    [asList],
  );
  return (
    <View className="h-[340px] w-[320px] gap-xs">
      <Button
        text="Show file 3"
        onPress={() => {
          setSelectedPath("src/file003.ts");
        }}
      />
      <Button
        text="Show file 150"
        onPress={() => {
          setSelectedPath("src/file150.ts");
        }}
      />
      <FileTree
        aria-label="Files"
        paths={paths}
        selectedPath={selectedPath}
        onSelect={(path) => {
          if (!refusing) setSelectedPath(path);
        }}
      />
    </View>
  );
}

export const FileTreeStrictModeTestsStory: ThisStory = {
  name: "FileTree Strict Mode Reveal Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Strict mode reveal">
        <StrictMode>
          <FarFiles />
        </StrictMode>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const tree = within(await findTree(canvasElement));
    await waitFor(async () => {
      await expectInView(tree.getByRole("treeitem", { selected: true }));
    });
  },
};

export const FileTreeListRevealTestsStory: ThisStory = {
  name: "FileTree List Reveal Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="List reveal">
        <FarFiles asList />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvas }) => {
    await waitFor(async () => {
      await expectInView(
        canvas.getByRole("button", { name: "src/file150.ts" }),
      );
    });
    await userEvent.click(canvas.getByRole("button", { name: "Show file 3" }));
    await waitFor(async () => {
      await expectInView(
        canvas.getByRole("button", { name: "src/file003.ts" }),
      );
    });

    // A press on a row in view does not move the list.
    const other = canvas.getByRole("button", { name: "src/file004.ts" });
    const { top } = other.getBoundingClientRect();
    await userEvent.click(other);
    await expect(other).toHaveAttribute("aria-current", "true");
    await expect(other.getBoundingClientRect().top).toBeCloseTo(top, 0);

    // A row cut by the edge is brought back whole.
    const cut = canvas.getByRole("button", { name: "src/file003.ts" });
    const scroller = getScroller(cut);
    scroller.scrollTop +=
      cut.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      cut.offsetHeight / 3;
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
    await userEvent.click(canvas.getByRole("button", { name: "Show file 3" }));
    await waitFor(async () => {
      await expectInView(
        canvas.getByRole("button", { name: "src/file003.ts" }),
      );
    });
  },
};

export const FileTreeListRefusedRevealTestsStory: ThisStory = {
  name: "FileTree List Refused Reveal Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="List refused reveal">
        <FarFiles asList refusing />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvas }) => {
    const showFile3 = canvas.getByRole("button", { name: "Show file 3" });
    await userEvent.click(showFile3);
    const file3 = await canvas.findByRole("button", { name: "src/file003.ts" });
    await waitFor(async () => {
      await expectInView(file3);
    });
    await userEvent.click(
      canvas.getByRole("button", { name: "Show file 150" }),
    );
    await waitFor(async () => {
      await expectInView(
        canvas.getByRole("button", { name: "src/file150.ts" }),
      );
    });

    // Pressed then refused: once scrolled away, it is brought back all the same.
    const scroller = getScroller(
      canvas.getByRole("button", { name: "src/file150.ts" }),
    );
    scroller.scrollTop = 0;
    await userEvent.click(
      await canvas.findByRole("button", { name: "src/file003.ts" }),
    );
    scroller.scrollTop = 4000;
    // The list keeps its first rows rendered, and tells what it shows later.
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: "src/file090.ts" }),
      ).not.toBeNull(),
    );
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
    await userEvent.click(showFile3);
    await waitFor(async () => {
      await expectInView(
        canvas.getByRole("button", { name: "src/file003.ts" }),
      );
    });
  },
};

function LiveTree(): ReactNode {
  const [step, setStep] = useState(0);
  return (
    <View className="h-[600px] gap-m">
      <Button
        text="Next step"
        onPress={() => {
          setStep(step + 1);
        }}
      />
      <FileTree
        aria-label="Files"
        paths={[
          "docs/guide.md",
          "src/index.ts",
          ...(step >= 1 ? ["lib/new/file.ts"] : []),
        ]}
        decorations={
          step >= 2 ? { "src/index.ts": lineCounts(4, 2) } : undefined
        }
        selectedPath={step >= 3 ? "docs/guide.md" : null}
        onSelect={fn()}
      />
    </View>
  );
}

export const FileTreeUpdateTestsStory: ThisStory = {
  name: "FileTree Update Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Update">
        <LiveTree />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvas, canvasElement }) => {
    const nextStep = canvas.getByRole("button", { name: "Next step" });
    const treeElement = await findTree(canvasElement);
    const tree = within(treeElement);
    await userEvent.click(await tree.findByRole("treeitem", { name: /docs/ }));
    await waitFor(() =>
      expect(tree.queryByRole("treeitem", { name: /guide\.md/ })).toBeNull(),
    );

    // A file arrives: its folder is open, the closed one stays closed.
    await userEvent.click(nextStep);
    await tree.findByRole("treeitem", { name: /file\.ts/ });
    await expect(
      tree.queryByRole("treeitem", { name: /guide\.md/ }),
    ).toBeNull();

    // A decoration changes alone.
    await userEvent.click(nextStep);
    await tree.findByRole("treeitem", { name: /index\.ts.*4 added/ });

    // The file shown is in the closed folder: it opens.
    await userEvent.click(nextStep);
    await tree.findByRole("treeitem", { name: /guide\.md/, selected: true });
  },
};

export const FileTreeSearchTestsStory: ThisStory = {
  name: "FileTree Search Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn() },
  render: ({ onSelect }) => (
    <Story noDarkMode>
      <Story.Section title="Search">
        <View className="h-[600px]">
          <DemoTree
            withSearchShortcut
            initialExpansion="closed"
            labels={{ search: "Rechercher", noResult: "Aucun résultat" }}
            onSelect={onSelect}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const treeElement = await findTree(canvasElement);
    const tree = within(treeElement);
    const search = canvas.getByRole("searchbox", { name: "Rechercher" });
    // oxlint-disable-next-line node-js/no-unsupported-features/node-builtins -- the browser's
    const isApple = /Mac|iPhone|iPad|iPod/u.test(navigator.platform);
    await userEvent.keyboard(
      isApple ? "{Meta>}p{/Meta}" : "{Control>}p{/Control}",
    );
    await expect(search).toHaveFocus();
    // The keys are shown until a query takes their place.
    await expect(search).toHaveAttribute(
      "aria-keyshortcuts",
      isApple ? "Meta+P" : "Control+P",
    );
    await expect(canvasElement.querySelector("kbd")).toBeVisible();

    // Nothing matches: said, rather than showing every file.
    await userEvent.type(search, "zzz");
    await expect(canvasElement.querySelector("kbd")).toBeNull();
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Aucun résultat",
    );
    await expect(treeElement.checkVisibility()).toBe(false);
    await userEvent.type(search, "{Escape}");
    await expect(search).toHaveValue("");
    await expect(treeElement.checkVisibility()).toBe(true);
    await tree.findByRole("treeitem", { name: /README/ });

    // Enter opens the first match, without leaving the field.
    await userEvent.type(search, "ui/src");
    await tree.findByRole("treeitem", { name: /LegacyList/ });
    await userEvent.type(search, "{Enter}");
    await expect(args.onSelect).toHaveBeenLastCalledWith(
      "packages/ui/src/FileTree.tsx",
    );
    await expect(search).toHaveFocus();

    // The arrows go on among the results, and Escape ends the search.
    await userEvent.keyboard("{ArrowDown}");
    await expect(search).not.toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() =>
      expect(args.onSelect).toHaveBeenLastCalledWith(
        "packages/ui/src/LegacyList.tsx",
      ),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(search).toHaveValue(""));
    await tree.findByRole("treeitem", { name: /LegacyList/, selected: true });
  },
};

export const FileTreeListTestsStory: ThisStory = {
  name: "FileTree List Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn(), onSelectedPress: fn() },
  render: ({ onSelect, onSelectedPress }) => (
    <Story noDarkMode>
      <Story.Section title="List">
        <View className="h-[600px]">
          <DemoTree
            paths={[
              "bin/cli",
              "bin/cli/index.ts",
              "constructor",
              "constructor",
              "logo.png",
            ]}
            statuses={{ "bin/cli": "deleted", "bin/cli/index.ts": "added" }}
            decorations={{
              "logo.png": { parts: [{ text: "left out" }], label: "A binary" },
            }}
            disabledPaths={["logo.png"]}
            onSelect={onSelect}
            onSelectedPress={onSelectedPress}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "bin/cli, Deleted" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "constructor" }),
    ).toBeVisible();

    const search = canvas.getByRole("searchbox");
    await userEvent.type(search, "INDEX");
    await expect(
      canvas.queryByRole("button", { name: "constructor" }),
    ).toBeNull();
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvas.getByRole("button", { name: "bin/cli/index.ts, Added" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(search).toHaveValue("");

    const file = canvas.getByRole("button", {
      name: "bin/cli/index.ts, Added",
    });
    await userEvent.click(file);
    await expect(file).toHaveAttribute("aria-current", "true");
    await userEvent.click(file);
    await expect(args.onSelect).toHaveBeenCalledExactlyOnceWith(
      "bin/cli/index.ts",
    );
    await expect(args.onSelectedPress).toHaveBeenCalledExactlyOnceWith(
      "bin/cli/index.ts",
    );

    const disabledFile = canvas.getByRole("button", {
      name: "logo.png, A binary",
    });
    await expect(disabledFile).toBeDisabled();
    await expect(within(disabledFile).getByTitle("A binary")).toHaveTextContent(
      "left out",
    );
    await userEvent.type(search, "logo{Enter}");
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
  },
};
