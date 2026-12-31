<h1 align="center">
  alouette-file-tree
</h1>

<p align="center">
  A tree of files for alouette, on web and native
</p>

<p align="center">
  <a href="https://npmjs.org/package/alouette-file-tree"><img src="https://img.shields.io/npm/v/alouette-file-tree.svg?style=flat-square" alt="npm version"></a>
  <a href="https://npmjs.org/package/alouette-file-tree"><img src="https://img.shields.io/npm/dw/alouette-file-tree.svg?style=flat-square" alt="npm downloads"></a>
  <a href="https://npmjs.org/package/alouette-file-tree"><img src="https://img.shields.io/node/v/alouette-file-tree.svg?style=flat-square" alt="node version"></a>
  <a href="https://npmjs.org/package/alouette-file-tree"><img src="https://img.shields.io/npm/types/alouette-file-tree.svg?style=flat-square" alt="types"></a>
</p>

`FileTree` shows files by folder, searchable, each with its git state and a short
text such as its line counts. The tree is drawn by
[`@pierre/trees`](https://trees.software) on web, loaded when it is first
rendered; on native the files are a flat list.

`FileOutline` shows files in the order the app gives, under groups that fold.

`FileTypeIcon` is the glyph of a file's type, known from its path.

## Setup

The app already runs [alouette](https://npmjs.org/package/alouette).

```bash
npm install alouette-file-tree
```

In the app's `global.css`, have Tailwind scan the package's source:

```css
@source '../node_modules/alouette-file-tree/src';
```

## Usage

```tsx
import { FileTree } from "alouette-file-tree";

<FileTree
  aria-label="Files"
  paths={["README.md", "src/index.ts", "src/ui/Button.tsx"]}
  statuses={{ "src/index.ts": "modified" }}
  selectedPath={openPath}
  onSelect={setOpenPath}
/>;
```

The tree fills its parent, which needs a bounded height: only the rows in view
are rendered.

`withSearch={false}` leaves out the search field, and `withSearchShortcut` focuses
it on ⌘P (Ctrl+P outside a Mac).

`onSelectedPress` is called when the file of `selectedPath` is pressed again, which
`onSelect` is not, and `disabledPaths` dims the files with nothing to open.

`labels` translates the search field and the states, in English by default.

### Files in an order of your own

`FileTree` sorts the files by folder. `FileOutline` keeps the order it is given,
under groups that fold, with what is read with a file (its tests) a level below
it:

```tsx
import { FileOutline } from "alouette-file-tree";

<FileOutline
  aria-label="Files in reading order"
  groups={[
    {
      id: "ui",
      title: "packages/ui",
      description: "2 files",
      folder: "packages/ui",
      files: [
        {
          path: "packages/ui/src/App.tsx",
          nested: [{ path: "packages/ui/src/App.test.tsx" }],
        },
        { path: "packages/ui/src/Button.tsx" },
      ],
    },
  ]}
  decorations={{ "packages/ui/src/App.tsx": { parts: [{ text: "entry" }] } }}
  selectedPath={openPath}
  onSelect={setOpenPath}
/>;
```

`disabled` on a file lists it with nothing to open, and `emphasized` sets its name
in bold.

It is as high as its rows, all of them rendered: put it in a scroll view.
