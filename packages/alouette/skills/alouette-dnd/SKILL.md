---
name: alouette-dnd
description: >
  Let the user put a list in order with the separate alouette-dnd package:
  ReorderableList, rows dragged by a handle on web (mouse, touch, keyboard) and
  moved by up and down buttons on every platform. Load when adding drag and
  drop, a sortable or reorderable list, move up and move down buttons, a
  ranking or a queue to order, or before installing dnd-kit or another drag
  library. Dropping files is alouette-files.
sources:
  - packages/alouette-dnd/src/reorderable-list.ts
  - packages/alouette-dnd/src/ReorderableList.tsx
  - packages/alouette-dnd/src/reorderableList.shared.ts
  - packages/alouette-dnd/src/defaultReorderableListLabels.ts
---

# alouette — Reorderable lists

## Setup

`alouette-dnd` is its own package: install it beside `alouette`, and scan its
source in the app's css entry:

```css
@source "../node_modules/alouette-dnd/src/**/*.{ts,tsx}";
```

It brings dnd-kit for web. Native needs no other module: there is no drag there,
the rows are moved by their buttons.

## The list

```tsx
import { ReorderableList } from "alouette-dnd/reorderable-list";

<ReorderableList
  aria-label="Tasks"
  items={tasks}
  getKey={(task) => task.id}
  getLabel={(task) => task.title}
  render={({ item }) => <Text className="font-body-bold">{item.title}</Text>}
  onReorder={setTasks}
  onRemove={(task) => setTasks(tasks.filter(({ id }) => id !== task.id))}
/>;
```

- Controlled: `onReorder` gives all the items in their new order, once the row
  is dropped, and the list has to be rendered with them. Keep a refused order
  out by saving it aside (a draft), not by ignoring the call.
- `render` is the content of a row only. The list draws the handle, the
  buttons, the separators and, with `onRemove`, the remove button.
- `withSeparators={false}` leaves out the lines between the rows, for contents
  with a frame of their own: a field, a card.
- `renderBelow` puts something under a row on its whole width: a `Message` about
  it.
- `getLabel` names the row and its controls for a screen reader. For an item
  being typed, fall back on something when it is empty.
- The list has no ground: put it in a `<Box className="surface surface-sm">` or a
  `Modal`. Escape cancels a drag without closing the dialog around it.
- `labels` translates the buttons, the handle and what is announced during a
  drag, in English by default. Each takes `{ label, position, count }`, except
  `dragInstructions`, a string.

`withMoveButtons={false}` leaves the up and down buttons out on web, for a row
already full of controls. Keep them whenever they fit: without them, dragging is
the only way to move a row with a pointer.

## Common Mistakes

### HIGH The index as the key

Wrong:

```tsx
<ReorderableList getKey={(task) => String(tasks.indexOf(task))} … />
```

Correct:

```tsx
<ReorderableList getKey={(task) => task.id} … />
```

A key follows its item: with the index, the fields of the rows swap their state
and the focus stays behind. Give an item without an id one when the edit starts.

### HIGH Reordering a filtered list as if it were the whole one

Wrong:

```tsx
<ReorderableList items={tasks.filter(isPending)} onReorder={setTasks} … />
```

Correct:

```tsx
<ReorderableList
  items={tasks.filter(isPending)}
  onReorder={(pending) => {
    const next = [...pending];
    setTasks(tasks.map((task) => (isPending(task) ? next.shift()! : task)));
  }}
  …
/>
```

`onReorder` gives only the items the list was given: the others would be lost.

See also: alouette-files/SKILL.md (dropping files), alouette-live-lists/SKILL.md
(a list that moves by itself).
