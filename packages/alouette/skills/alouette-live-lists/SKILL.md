---
name: alouette-live-lists
description: >
  Keep a list fed in real time (server-sent events, subscriptions, polling)
  from moving under a click. ListHoldScope wraps the region and holds its lists
  while the user is about to press a row: pointer inside, keyboard focus
  inside, a menu or modal opened from inside. useHeldList gives the rows to
  render, keeping their order, membership and group while held, and
  HeldListItem wraps each row (ghost for a removed row, highlight for an
  arrival, move animation, press guard). A notice counts the waiting changes;
  they apply when the hold ends, when the notice is pressed or on any gesture.
  Alouette's pressables, inputs, menus and modals already report gestures and
  hold the scope. Load when a list, board or table updates live and its rows
  can be pressed, rows jump while the user clicks, or a "N new updates" pill is
  wanted.
sources:
  - packages/alouette/src/ui/containers/ListHoldScope.web.tsx
  - packages/alouette/src/ui/containers/ListHoldScope.tsx
  - packages/alouette/src/ui/containers/ListHoldScope.shared.tsx
  - packages/alouette/src/ui/containers/useHeldList.ts
  - packages/alouette/src/ui/containers/HeldListItem.tsx
  - packages/alouette/src/ui/containers/HeldListItem.web.tsx
  - packages/alouette/src/ui/containers/HeldListItem.shared.ts
  - packages/alouette/src/ui/containers/holdList.ts
  - packages/alouette/src/ui/containers/ListHoldContext.ts
  - packages/alouette/src/ui/containers/listHoldStore.ts
  - packages/alouette/src/ui/containers/PendingUpdatesNotice.tsx
  - packages/alouette/src/ui/containers/ListHold.stories.tsx
---

# alouette — Live lists

A row that moves at the instant the user presses sends the press to the row
that slid into its place. A list whose data arrives on its own (SSE, a
subscription, polling) and whose rows can be pressed holds still instead,
with three pieces:

- `ListHoldScope` around the region,
- `useHeldList` in each list, to get the rows to render,
- `HeldListItem` around each row, keyed by `entry.key`.

A list that never updates on its own, or whose rows cannot be pressed, needs
none of it.

## Setup

```tsx
import {
  HeldListItem,
  ListHoldScope,
  PressableListItem,
  Text,
  useHeldList,
} from "alouette";

function Inbox({ messages }: { messages: Message[] }): ReactNode {
  return (
    <ListHoldScope className="gap-xs">
      <MessageRows messages={messages} />
    </ListHoldScope>
  );
}

function MessageRows({ messages }: { messages: Message[] }): ReactNode {
  const entries = useHeldList({
    items: messages,
    keyOf: (message) => message.id,
  });
  return entries.map((entry) => (
    <HeldListItem key={entry.key} entry={entry}>
      <PressableListItem onPress={() => open(entry.item.id)}>
        <Text>{entry.item.subject}</Text>
      </PressableListItem>
    </HeldListItem>
  ));
}
```

`useHeldList` must be called **inside** the scope: it reads the scope from
context. Outside one it passes the items through, every render being an apply.

Source: packages/alouette/src/ui/containers/useHeldList.ts

## What the user sees while held

| upstream change          | shown while held                                      |
| ------------------------ | ----------------------------------------------------- |
| content of a row changed | in place, with its latest content                     |
| row moved or regrouped   | at its held position and group; counted as pending    |
| row added                | not shown; counted as pending                         |
| row removed              | a dimmed, unpressable ghost in place; counted pending |

The scope's notice ("3 updates · 1 urgent") sits over the top edge without
taking layout space; pressing it applies. Changes also apply 400 ms after the
hold ends, and at once on any gesture on the page — a press, a menu choice, a
value typed or selected. For 2.5 s after a gesture, changes show live even while
held, so the result of the user's own action is not held back. Timings are
exported as `listHoldTimingsMs`.

Each time rows move on screen, presses inside the scope are swallowed for
400 ms, whatever caused the move.

Source: packages/alouette/src/ui/containers/listHoldStore.ts

## Groups, buckets and columns: `placementOf`

A row's group is held with its order. Return the group from `placementOf`, and
render from `entry.placement`, never from the item's own field:

```tsx
const entries = useHeldList({
  items: tickets,
  keyOf: (ticket) => ticket.id,
  placementOf: (ticket) => ticket.status,
});

<Column title="To do">
  {entries
    .filter((entry) => entry.placement === "todo")
    .map((entry) => (
      <HeldListItem key={entry.key} entry={entry}>
        …
      </HeldListItem>
    ))}
</Column>;
```

Source: packages/alouette/src/ui/containers/holdList.ts

## Where the scope goes

Around the region the user's pointer travels in while aiming at a row: the
lists, plus the controls that sit between their rows. One scope covers several
lists (a board's columns) and adds up their pending changes in one notice. Leave
filters and toolbars outside unless they sit among the rows: a gesture on them
applies anyway.

A `ListHoldScope` inside another one delegates to it — one notice per region —
so a component that ships its own scope can be placed inside a page's scope.

## Urgency and the notice label

```tsx
<ListHoldScope
  urgentAccent="danger"
  formatNotice={({ count, urgent }) =>
    urgent > 0 ? `${count} new · ${urgent} need you` : `${count} new`
  }
>
  <AlertRows alerts={alerts} />
</ListHoldScope>;

useHeldList({
  items: alerts,
  keyOf: (alert) => alert.id,
  isUrgent: (alert) => alert.severity === "high",
});
```

`urgent` counts the pending added and moved rows `isUrgent` flags; the notice is
neutral when it is 0 and takes `urgentAccent` (warning by default) otherwise.
The notice is a polite live region (`role="status"`), mounted before there is
anything to announce, so a screen reader reads the first count and every change
after it. `PendingUpdatesNotice` is exported for an app that places the notice
itself: render it whatever the count, since at 0 it is that empty region, and
a region inserted with its content is not read.

Source: packages/alouette/src/ui/containers/PendingUpdatesNotice.tsx

## Already wired

- `Popover`, and so `Menu` and `Select`, and `Modal` hold the nearest scope
  while open: a menu opened from a row keeps the list still while the pointer is
  on the menu, outside the scope.
- `PressableBox` (`Button`, `IconButton`, `PressableListItem`, `MenuItem`…),
  `InputText` and every controllable input (`Select`, `Checkbox`, `Switch`,
  `RadioButtonGroup`, `Tabs`…) report a gesture. A press on a trigger that opens
  a popup (`aria-haspopup` / `aria-expanded`) does not.
- A custom overlay calls `useHoldWhile(open)`; a custom gesture (a keyboard
  shortcut, a raw pressable) calls the function `useReportGesture()` returns.
  `useListHold()` reads `{ held, flush }`.

Source: packages/alouette/src/ui/containers/ListHoldContext.ts

## Platforms

Web holds on pointer and keyboard focus, and animates moves. Native holds while
a touch is in progress and does not animate moves; it detects a move from a
row's own layout only, so a row carried by a parent that moved is not guarded.

Source: packages/alouette/src/ui/containers/HeldListItem.tsx

## Common Mistakes

### HIGH Rendering `items` instead of the held entries

Wrong:

```tsx
useHeldList({ items: tickets, keyOf: (ticket) => ticket.id });
return tickets.map((ticket) => <TicketRow key={ticket.id} ticket={ticket} />);
```

Correct:

```tsx
const entries = useHeldList({ items: tickets, keyOf: (ticket) => ticket.id });
return entries.map((entry) => (
  <HeldListItem key={entry.key} entry={entry}>
    <TicketRow ticket={entry.item} />
  </HeldListItem>
));
```

The rows on screen are the held ones; `items` is what upstream sent.

Source: packages/alouette/src/ui/containers/useHeldList.ts

### HIGH Grouping by the item's field instead of `entry.placement`

Wrong:

```tsx
entries.filter((entry) => entry.item.status === "done");
```

Correct:

```tsx
useHeldList({ items, keyOf, placementOf: (ticket) => ticket.status });
entries.filter((entry) => entry.placement === "done");
```

The item carries its latest content: a ticket moved to "done" while held would
jump column under the pointer.

Source: packages/alouette/src/ui/containers/holdList.ts

### MEDIUM Calling `useHeldList` in the component that renders the scope

Wrong:

```tsx
function Inbox({ messages }: InboxProps): ReactNode {
  const entries = useHeldList({ items: messages, keyOf });
  return <ListHoldScope>{entries.map(…)}</ListHoldScope>;
}
```

Correct: render the scope, and call `useHeldList` in a child inside it (see
Setup). Above the scope the hook finds no scope and never holds.

Source: packages/alouette/src/ui/containers/ListHoldContext.ts

See also: alouette-actions/SKILL.md for `PressableListItem` and row `actions`;
alouette-menus/SKILL.md for row menus; alouette-animation/SKILL.md for
`PresenceList`, which animates a list that is not fed in real time.
