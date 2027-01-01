import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Box,
  Button,
  DensityScope,
  ScrollView,
  Story,
  StoryGrid,
  View,
} from "alouette";
import { PackageRegularIcon } from "alouette-icons/phosphor-icons/Package";
import { type ReactNode, useState } from "react";
import { FileOutline } from "./FileOutline";
import type { FileOutlineLabelProps } from "./fileOutline.shared";

type ThisStory = StoryObj<typeof FileOutline>;

/** A change in the order it is read, each file followed by its tests. */
const readingOrder = {
  groups: [
    {
      id: "ui",
      title: "packages/ui",
      icon: <PackageRegularIcon />,
      description: "3 files · 2 tests",
      folder: "packages/ui",
      files: [
        {
          path: "packages/ui/src/screens/PullRequest.tsx",
          emphasized: true,
          nested: [
            { path: "packages/ui/src/screens/PullRequest.stories.tsx" },
            { path: "packages/ui/src/screens/__tests__/render.tsx" },
          ],
        },
        { path: "packages/ui/src/FileTree.tsx" },
        { path: "packages/ui/src/LegacyList.tsx" },
      ],
    },
    {
      id: "sdk",
      title: "packages/sdk",
      icon: <PackageRegularIcon />,
      description: "2 files",
      folder: "packages/sdk",
      files: [
        { path: "packages/sdk/src/diff/types.ts" },
        { path: "packages/sdk/src/generated.json", disabled: true },
      ],
    },
  ],
  statuses: {
    "packages/ui/src/screens/PullRequest.tsx": "modified",
    "packages/ui/src/screens/PullRequest.stories.tsx": "added",
    "packages/ui/src/screens/__tests__/render.tsx": "renamed",
    "packages/ui/src/FileTree.tsx": "added",
    "packages/ui/src/LegacyList.tsx": "deleted",
    "packages/sdk/src/diff/types.ts": "modified",
  },
  decorations: {
    "packages/ui/src/screens/PullRequest.tsx": { parts: [{ text: "entry" }] },
    "packages/ui/src/FileTree.tsx": { parts: [{ text: "viewed" }] },
    "packages/sdk/src/generated.json": {
      parts: [{ text: "left out" }],
      label: "Left out: a generated file",
    },
  },
} satisfies Pick<FileOutlineLabelProps, "decorations" | "groups" | "statuses">;

interface DemoOutlineProps extends Partial<
  Omit<FileOutlineLabelProps, "aria-labelledby">
> {
  initialPath?: string | null;
}

function DemoOutline({
  initialPath = null,
  onSelect,
  ...props
}: DemoOutlineProps): ReactNode {
  const [selectedPath, setSelectedPath] = useState(initialPath);
  return (
    <FileOutline
      aria-label="Files in reading order"
      groups={readingOrder.groups}
      selectedPath={selectedPath}
      onSelect={(path) => {
        setSelectedPath(path);
        onSelect?.(path);
      }}
      {...props}
    />
  );
}

function DemoCol({
  title,
  ...props
}: DemoOutlineProps & { title: string }): ReactNode {
  return (
    <StoryGrid.Col title={title}>
      <Box className="surface surface-sm w-[320px]">
        <DemoOutline {...props} />
      </Box>
    </StoryGrid.Col>
  );
}

export default {
  title: "alouette-file-tree/FileOutline",
  component: FileOutline,
  parameters: {
    componentSubtitle:
      "Files in the order given, under groups that fold, each with what is read with it.",
  },
} satisfies Meta<typeof FileOutline>;

export const FileOutlinePreviewStory: ThisStory = {
  name: "FileOutline Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: () => (
    <Box className="surface surface-sm">
      <DemoOutline {...readingOrder} />
    </Box>
  ),
};

export const FileOutlineVariantsStory: ThisStory = {
  name: "FileOutline Variants",
  render: () => (
    <Story>
      <Story.Section title="Files">
        <StoryGrid.Row flexWrap>
          <DemoCol title="groups alone" />
          <DemoCol title="statuses and decorations" {...readingOrder} />
          <DemoCol
            title="a file selected"
            {...readingOrder}
            initialPath="packages/ui/src/screens/PullRequest.stories.tsx"
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Density">
        <StoryGrid.Row flexWrap>
          <DensityScope density="comfortable">
            <DemoCol title="comfortable" {...readingOrder} />
          </DensityScope>
          <DensityScope density="compact">
            <DemoCol title="compact" {...readingOrder} />
          </DensityScope>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Content">
        <StoryGrid.Row flexWrap>
          <DemoCol
            title="long names"
            groups={[
              {
                id: "long",
                title: "packages/a-package-with-a-very-long-name-indeed",
                description: "12 files · 4 tests",
                files: [
                  {
                    path: "packages/a-package-with-a-very-long-name-indeed/src/index.ts",
                    emphasized: true,
                    nested: [
                      {
                        path: "packages/a-package-with-a-very-long-name-indeed/src/aFileWithAVeryLongNameNobodyShortened.test.ts",
                      },
                    ],
                  },
                ],
              },
            ]}
            statuses={{
              "packages/a-package-with-a-very-long-name-indeed/src/index.ts":
                "modified",
            }}
            decorations={{
              "packages/a-package-with-a-very-long-name-indeed/src/index.ts": {
                parts: [{ text: "entry · viewed" }],
              },
            }}
          />
          <DemoCol
            title="without icon nor description"
            groups={[
              {
                id: "root",
                title: "Root",
                files: [{ path: "package.json" }, { path: "README.md" }],
              },
            ]}
          />
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const FileOutlineFocusVariantsStory: ThisStory = {
  name: "FileOutline Focus Variants",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="A closed group, a row focused with the keyboard">
        <DemoCol
          title="after the arrow keys"
          {...readingOrder}
          initialPath="packages/ui/src/FileTree.tsx"
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard("{End}{ArrowLeft}{ArrowLeft}");
    await expect(
      canvas.getByRole("treeitem", { name: /^packages\/sdk,/ }),
    ).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    await expect(
      canvas.getByRole("treeitem", { name: /render\.tsx/ }),
    ).toHaveFocus();
  },
};

export const FileOutlineTestsStory: ThisStory = {
  name: "FileOutline Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn() },
  render: ({ onSelect }) => (
    <Story noDarkMode>
      <Story.Section title="Outline">
        <DemoOutline {...readingOrder} onSelect={onSelect} />
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvas }) => {
    const getRow = (name: RegExp): HTMLElement =>
      canvas.getByRole("treeitem", { name });

    // In the order given, which is not that of the names.
    await expect(
      canvas
        .getAllByRole("treeitem")
        .map((row) => [
          row.getAttribute("aria-level"),
          row.getAttribute("aria-label"),
        ]),
    ).toEqual([
      ["1", "packages/ui, 3 files · 2 tests"],
      ["2", "packages/ui/src/screens/PullRequest.tsx, Modified, entry"],
      ["3", "packages/ui/src/screens/PullRequest.stories.tsx, Added"],
      ["3", "packages/ui/src/screens/__tests__/render.tsx, Renamed"],
      ["2", "packages/ui/src/FileTree.tsx, Added, viewed"],
      ["2", "packages/ui/src/LegacyList.tsx, Deleted"],
      ["1", "packages/sdk, 2 files"],
      ["2", "packages/sdk/src/diff/types.ts, Modified"],
      ["2", "packages/sdk/src/generated.json, Left out: a generated file"],
    ]);
    // Named from the folder of the group, and of the file for a nested one.
    await expect(getRow(/PullRequest\.tsx/)).toHaveTextContent(
      /^PullRequest\.tsx\s+src\/screensentryM$/,
    );
    await expect(getRow(/render\.tsx/)).toHaveTextContent(
      /^render\.tsx\s+__tests__R$/,
    );

    // A file to start from stands out, among those of its level and below it.
    const getWeightedFont = (name: string): string =>
      getComputedStyle(canvas.getByText(name)).fontFamily;
    await expect(getWeightedFont("PullRequest.tsx")).not.toBe(
      getWeightedFont("FileTree.tsx"),
    );
    await expect(getWeightedFont("PullRequest.stories.tsx")).toBe(
      getWeightedFont("FileTree.tsx"),
    );

    // Why a file is left out, on hover: its row, disabled, lets the pointer in.
    const decoration = canvas.getByText("left out");
    await expect(decoration.closest("[title]")?.getAttribute("title")).toBe(
      "Left out: a generated file",
    );
    await expect(decoration).not.toHaveStyle({ pointerEvents: "none" });

    // The file selected is pressed again: the app may bring it back to its top.
    await userEvent.click(getRow(/types\.ts/));
    await expect(getRow(/types\.ts/)).toHaveAttribute("aria-selected", "true");
    await userEvent.click(getRow(/types\.ts/));
    await expect(args.onSelect).toHaveBeenCalledTimes(2);

    await userEvent.click(getRow(/generated/), { pointerEventsCheck: 0 });
    await expect(args.onSelect).toHaveBeenCalledTimes(2);

    // Closing the group of the selected file leaves it closed.
    await userEvent.click(getRow(/^packages\/sdk,/));
    await expect(getRow(/^packages\/sdk,/)).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(
      canvas.queryByRole("treeitem", { name: /types\.ts/ }),
    ).toBeNull();
  },
};

export const FileOutlineKeyboardTestsStory: ThisStory = {
  name: "FileOutline Keyboard Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onSelect: fn() },
  render: ({ onSelect }) => (
    <Story noDarkMode>
      <Story.Section title="Keyboard">
        <View className="gap-m">
          <DemoOutline
            {...readingOrder}
            initialPath="packages/ui/src/FileTree.tsx"
            onSelect={onSelect}
          />
          <Button text="After" onPress={fn()} />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvas }) => {
    const getRow = (name: RegExp): HTMLElement =>
      canvas.getByRole("treeitem", { name });

    // One Tab stop, on the file selected.
    await userEvent.tab();
    await expect(getRow(/FileTree/)).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(getRow(/FileTree/)).toHaveFocus();

    await userEvent.keyboard("{ArrowUp}");
    await expect(getRow(/render\.tsx/)).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(getRow(/PullRequest\.tsx/)).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(getRow(/PullRequest\.stories/)).toHaveFocus();

    // Enter and Space open the file, once each.
    await userEvent.keyboard("{Enter}");
    await expect(args.onSelect).toHaveBeenCalledExactlyOnceWith(
      "packages/ui/src/screens/PullRequest.stories.tsx",
    );
    await userEvent.keyboard("{ArrowDown} ");
    await expect(args.onSelect).toHaveBeenCalledTimes(2);
    await expect(args.onSelect).toHaveBeenLastCalledWith(
      "packages/ui/src/screens/__tests__/render.tsx",
    );

    // A group closes and opens under the focus, which stays on it.
    await userEvent.keyboard("{Home}{ArrowLeft}");
    const group = getRow(/^packages\/ui,/);
    await expect(group).toHaveFocus();
    await expect(group).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowRight}");
    await expect(group).toHaveAttribute("aria-expanded", "true");

    // A disabled row is reached, and opens nothing.
    await userEvent.keyboard("{End}");
    await expect(getRow(/generated/)).toHaveFocus();
    await userEvent.keyboard("{Enter} ");
    await expect(args.onSelect).toHaveBeenCalledTimes(2);
  },
};

function PinnedOutline(): ReactNode {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  return (
    <View className="w-[320px] gap-m">
      <Button
        text="Show the last file"
        onPress={() => {
          setSelectedPath("b/file29.ts");
        }}
      />
      <Button
        text="Show the first file"
        onPress={() => {
          setSelectedPath("b/file00.ts");
        }}
      />
      <ScrollView
        aria-label="Column"
        role="region"
        className="h-[240px] bg-screen"
      >
        <FileOutline
          aria-label="Files"
          groups={["a", "b"].map((folder) => ({
            id: folder,
            title: folder,
            folder,
            files: Array.from({ length: 30 }, (_, index) => ({
              path: `${folder}/file${String(index).padStart(2, "0")}.ts`,
            })),
          }))}
          groupRowClassName="bg-screen web:sticky web:top-0 web:z-1"
          selectedPath={selectedPath}
          onSelect={setSelectedPath}
        />
      </ScrollView>
    </View>
  );
}

export const FileOutlineRevealTestsStory: ThisStory = {
  name: "FileOutline Reveal Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="A group pinned over its files">
        <PinnedOutline />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvas }) => {
    const column = canvas.getByRole("region", { name: "Column" });
    const getRow = (name: string): HTMLElement =>
      canvas.getByRole("treeitem", { name });
    const expectBelowGroup = async (row: HTMLElement): Promise<void> => {
      const { top, bottom } = row.getBoundingClientRect();
      await expect(top).toBeGreaterThanOrEqual(
        getRow("b").getBoundingClientRect().bottom - 0.5,
      );
      await expect(bottom).toBeLessThanOrEqual(
        column.getBoundingClientRect().bottom + 0.5,
      );
    };

    // Its group is closed: it opens.
    await userEvent.click(getRow("b"));
    await expect(
      within(column).queryByRole("treeitem", { name: "b/file29.ts" }),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: "Show the last file" }),
    );
    await waitFor(() => expectBelowGroup(getRow("b/file29.ts")));

    // Upwards, it stops under the group pinned.
    await userEvent.click(
      canvas.getByRole("button", { name: "Show the first file" }),
    );
    await waitFor(() => expectBelowGroup(getRow("b/file00.ts")));

    // So does a row reached with the keyboard.
    await userEvent.click(getRow("b/file03.ts"));
    column.scrollTop += 60;
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(getRow("b/file01.ts")).toHaveFocus();
    await expectBelowGroup(getRow("b/file01.ts"));
  },
};
