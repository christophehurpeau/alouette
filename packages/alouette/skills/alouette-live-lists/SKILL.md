---
name: alouette-live-lists
description: >
  Keep a list fed in real time (server-sent events, subscriptions, polling)
  from moving under a click, with ListHoldScope, useHeldList and HeldListItem.
  Load when a list, board or table updates live and its rows can be pressed,
  rows jump while the user clicks, or a "N new updates" pill is wanted.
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

## What the user sees while held

| upstream change          | shown while held                                      |
| ------------------------ | ----------------------------------------------------- |
| content of a row changed | in place, with its latest content                     |
| row moved or regrouped   | at its held position and group; counted as pending    |
| row added                | not shown; counted as pending                         |
| row removed              | a dimmed, unpressable ghost in place; counted pending |

The scope's notice ("3 updates · 1 urgent") sits over the top edge without taking
layout space. Changes apply when it is pressed, shortly after the hold ends, and at
once on any gesture on the page, so the result of the user's own action is not held
back. Presses are ignored for an instant each time rows move.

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

The notice is neutral until a pending row is urgent, then takes `urgentAccent`
(warning by default). `PendingUpdatesNotice` is exported to place it yourself:
render it whatever the count, or a screen reader misses the first one.

## Already wired

- `Popover`, `Menu`, `Select` and `Modal` hold the nearest scope while open.
- alouette's pressables and inputs report a gesture.
- A custom overlay calls `useHoldWhile(open)`; a custom gesture (a keyboard
  shortcut, a raw pressable) calls the function `useReportGesture()` returns.
  `useListHold()` reads `{ held, flush }`.

## Platforms

Web holds on pointer and keyboard focus, and animates moves. Native holds while a
touch is in progress and does not animate moves.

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

See also: alouette-actions/SKILL.md for `PressableListItem` and row `actions`;
alouette-menus/SKILL.md for row menus; alouette-animation/SKILL.md for
`PresenceList`, which animates a list that is not fed in real time.
