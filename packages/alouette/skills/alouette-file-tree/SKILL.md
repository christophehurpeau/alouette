---
name: alouette-file-tree
description: >
  Show files by folder with the separate alouette-file-tree package: FileTree, a
  searchable tree with each file's git state on web, a flat list on native,
  and FileTypeIcon, the glyph of a file's type. Load when adding a file
  explorer, a repository browser, the list of the files a diff or a pull request
  changed, a go to file shortcut, or before installing a tree library. Picking
  or dropping files is alouette-files, editing one is alouette-editor.
sources:
  - packages/alouette-file-tree/src/index.ts
  - packages/alouette-file-tree/src/FileTree.tsx
  - packages/alouette-file-tree/src/FilesView.web.tsx
  - packages/alouette-file-tree/src/fileTree.shared.ts
  - packages/alouette-file-tree/src/defaultFileTreeLabels.ts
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
`status` takes its color, and `label` is what a screen reader hears:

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
