<h1 align="center">
  alouette-dnd
</h1>

<p align="center">
  Lists reordered by drag and drop for alouette, on web and native
</p>

<p align="center">
  <a href="https://npmjs.org/package/alouette-dnd"><img src="https://img.shields.io/npm/v/alouette-dnd.svg?style=flat-square" alt="npm version"></a>
  <a href="https://npmjs.org/package/alouette-dnd"><img src="https://img.shields.io/npm/dw/alouette-dnd.svg?style=flat-square" alt="npm downloads"></a>
  <a href="https://npmjs.org/package/alouette-dnd"><img src="https://img.shields.io/node/v/alouette-dnd.svg?style=flat-square" alt="node version"></a>
  <a href="https://npmjs.org/package/alouette-dnd"><img src="https://img.shields.io/npm/types/alouette-dnd.svg?style=flat-square" alt="types"></a>
</p>

`ReorderableList` is a list the user puts in order. On web a row is dragged by
its handle, with a mouse, a finger or the keyboard. On every platform, buttons
move it up or down.

## Setup

The app already runs [alouette](https://npmjs.org/package/alouette).

```bash
npm install alouette-dnd
```

In the app's `global.css`, have Tailwind scan the package's source:

```css
@source '../node_modules/alouette-dnd/src';
```

## Usage

```tsx
import { ReorderableList } from "alouette-dnd/reorderable-list";

<ReorderableList
  aria-label="Playlist"
  items={pages}
  getKey={(page) => page.id}
  getLabel={(page) => page.title}
  render={({ item }) => <Text>{item.title}</Text>}
  onReorder={setPages}
  onRemove={(page) => removePage(page.id)}
/>;
```

The list is controlled: `onReorder` gives the items in their new order.

`labels` translates the buttons and what a screen reader hears, in English by
default.
