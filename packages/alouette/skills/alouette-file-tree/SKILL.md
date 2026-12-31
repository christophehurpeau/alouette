---
name: alouette-file-tree
description: >
  Show files by folder with the separate alouette-file-tree package: FileTree, a
  searchable tree with each file's git state on web, a flat list on native,
  FileOutline, files in an order of the app's own under groups that fold, and
  FileTypeIcon, the glyph of a file's type. Load when adding a file
  explorer, a repository browser, the list of the files a diff or a pull request
  changed, a reading order, a go to file shortcut, or before installing a tree
  library. Picking or dropping files is alouette-files, editing one is
  alouette-editor.
sources:
  - packages/alouette-file-tree/src/index.ts
  - packages/alouette-file-tree/src/FileTree.tsx
  - packages/alouette-file-tree/src/FilesView.web.tsx
  - packages/alouette-file-tree/src/fileTree.shared.ts
  - packages/alouette-file-tree/src/defaultFileTreeLabels.ts
  - packages/alouette-file-tree/src/FileOutline.tsx
  - packages/alouette-file-tree/src/fileOutline.shared.ts
  - packages/alouette-file-tree/src/FileTypeIcon.tsx
---

# alouette — File trees

## Setup

`alouette-file-tree` is its own package: install it beside `alouette`, and scan
its source in the app's css entry:

```css
@source "../node_modules/alouette-file-tree/src/**/*.{ts,tsx}";
```

The tree loads its library when it is first rendered: no `lazy` is needed in the
app.

## The tree

```tsx
import { FileTree } from "alouette-file-tree";

<View className="min-h-0 flex-1">
  <FileTree
    aria-label="Files"
    paths={files.map(({ path }) => path)}
    selectedPath={openPath}
    onSelect={setOpenPath}
  />
</View>;
```

- `paths` are files only: the folders come from them.
- `selectedPath` is the file shown elsewhere, `null` for none. Without the prop, a
  press selects nothing and each one calls `onSelect`: for a tree that scrolls to
  a place already on screen.
- `onSelect` is not called for `selectedPath`, already open in an editor. In a
  diff, `onSelectedPress` is: give both the function that scrolls to the file.
- `disabledPaths` lists files with nothing to open (a binary left out of a diff):
  dimmed, reached with the arrow keys, never passed to `onSelect`. A decoration
  says why.
- `initialExpansion="closed"` for a whole repository. A diff stays open.
- The search field is part of it: never put an `InputSearch` above. `withSearch={false}`
  leaves it out, for a few files.
- `withSearchShortcut` focuses the search on ⌘P / Ctrl+P from anywhere on the page,
  in place of the browser's Print: one tree at most has it.
- Under `<DensityScope density="compact">` the rows are tighter, for a side panel
  driven by a mouse.
- `labels` translates the search and the states, in English by default.

## Git states and line counts

`statuses` and `decorations` are records by path. The part of a decoration with a
`status` takes its color, and `label` is what a screen reader hears, and its
tooltip on web:

```tsx
<FileTree
  aria-label="Changes"
  paths={changes.map(({ path }) => path)}
  statuses={Object.fromEntries(
    changes.map(({ path, status }) => [path, status]),
  )}
  decorations={Object.fromEntries(
    changes.map(({ path, added, deleted }) => [
      path,
      {
        parts: [
          { text: `+${added}`, status: "added" },
          { text: " " },
          { text: `−${deleted}`, status: "deleted" },
        ],
        label: `${added} added, ${deleted} removed`,
      },
    ]),
  )}
  selectedPath={shownPath}
  onSelect={setShownPath}
/>
```

`statusColors` replaces the colors, to match the theme of a diff shown beside.

## An order of the app's own

`FileTree` sorts by folder and cannot be given another order. When the order
carries the meaning (the files of a change in the order to read them, the results
of a search by relevance), use `FileOutline`:

```tsx
<ScrollView>
  <FileOutline
    aria-label="Files in reading order"
    groups={[
      {
        id: "ui",
        title: "packages/ui",
        description: "2 files · 1 test",
        folder: "packages/ui",
        files: [
          {
            path: "packages/ui/src/App.tsx",
            emphasized: true,
            nested: [{ path: "packages/ui/src/App.test.tsx" }],
          },
          { path: "packages/ui/src/Button.tsx" },
        ],
      },
    ]}
    decorations={{ "packages/ui/src/App.tsx": { parts: [{ text: "entry" }] } }}
    groupRowClassName="bg-screen web:sticky web:top-0 web:z-1"
    selectedPath={shownPath}
    onSelect={scrollToFile}
  />
</ScrollView>
```

- `nested` is one level: what is read with the file. `disabled` lists a file with
  nothing to open. `emphasized` sets a name in bold, for where to start: a screen
  reader is not told, so say it in a decoration too.
- `folder` is left out of the rows of the group; screen readers hear the whole path.
- `statuses`, `decorations` and `statusColors` are those of `FileTree`. A word about
  a file ("entry", "viewed") is a decoration.
- `onSelect` is called for `selectedPath` too, where `FileTree` has
  `onSelectedPress`: in a diff, it brings the file back to its top.
- `groupRowClassName` pins the groups on web. The ground is the one the outline is
  on, or the files show through.
- It is as high as its rows and renders all of them: it goes in a scroll view, and
  thousands of files go in a `FileTree`.

## Common Mistakes

### HIGH A tree without a bounded height

Wrong:

```tsx
<ScrollView>
  <FileTree aria-label="Files" paths={paths} onSelect={open} />
</ScrollView>
```

Correct:

```tsx
<View className="min-h-0 flex-1">
  <FileTree aria-label="Files" paths={paths} onSelect={open} />
</View>
```

The tree scrolls by itself and renders the rows in view only: in a parent that
grows with its content, it has no height and shows nothing.

See also: alouette-files/SKILL.md (picking files), alouette-editor/SKILL.md
(editing the file selected).
