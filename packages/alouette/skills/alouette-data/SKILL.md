---
name: alouette-data
description: >
  Show a value the app already holds: Badge (status, count or category pill),
  Indicator (a count or a dot pinned to the corner of an avatar or an icon
  button), Avatar, Bullet, EditableItem and EditableSection (a value behind an
  edit button), Code and CodeBlock, Blockquote and Citation, Disclosure
  (collapsible content). Load when showing a status chip, an unread count on a
  bell button, an online or presence dot, an icon list, an avatar, a value or
  section with an edit affordance, code, a quote, collapsible details, or
  rendering markdown.
sources:
  - packages/alouette/src/ui/data/Badge.tsx
  - packages/alouette/src/ui/data/Badge.stories.tsx
  - packages/alouette/src/ui/data/Indicator.tsx
  - packages/alouette/src/ui/data/Indicator.stories.tsx
  - packages/alouette/src/ui/data/EditableItem.tsx
  - packages/alouette/src/ui/data/EditableItem.stories.tsx
  - packages/alouette/src/ui/containers/EditableSection.tsx
  - packages/alouette/src/ui/containers/EditableSection.stories.tsx
  - packages/alouette/src/ui/data/Bullet.tsx
  - packages/alouette/src/ui/data/Bullet.stories.tsx
  - packages/alouette/src/ui/data/Code.tsx
  - packages/alouette/src/ui/data/CodeBlock.tsx
  - packages/alouette/src/ui/data/Blockquote.tsx
  - packages/alouette/src/ui/data/Citation.tsx
  - packages/alouette/src/ui/data/Avatar.tsx
  - packages/alouette/src/ui/data/AvatarImage.tsx
  - packages/alouette/src/ui/containers/Disclosure.tsx
---

This skill builds on alouette-theming. Read it first for the accent model.

# alouette — Data display

`Badge` is a small, self-sizing pill that labels something: a status, a count, a
category. It is display-only — it renders no press handling and no accessible
role, and is never wrapped in a `Link` or `Pressable` to gain one; put the link
beside it.

## Setup

```tsx
import { Badge } from "alouette";

<Badge>New</Badge>;
```

## Core Patterns

### Accent

`accent` defaults to the inherited accent (`"brand"` outside an accent scope).
`"neutral"` is a grayscale badge under an accented ancestor.

```tsx
<Badge accent="success">Paid</Badge>
<Badge accent="danger">Overdue</Badge>
<Badge accent="neutral">Draft</Badge>
```

### Variants

```tsx
<Badge>Draft</Badge>                          {/* solid, the default */}
<Badge variant="solid.enabled">Active</Badge> {/* must read as switched-on */}
<Badge variant="outlined">Archived</Badge>    {/* the quietest */}
```

### Size and icon

`size` (`"sm" | "md"`) sizes the icon too: do not size it yourself.

```tsx
import { StarRegularIcon } from "alouette-icons/phosphor-icons/Star";

<Badge size="sm" icon={<StarRegularIcon />}>
  Featured
</Badge>;
```

### Placement

The badge is `self-start`, so it never stretches to fill a stack. Position it
with a wrapper — it takes no `className`.

```tsx
<View className="flex-row gap-xs items-center">
  <Text className="text-base">Invoice #128</Text>
  <Badge accent="success" size="sm">
    Paid
  </Badge>
</View>
```

## Avatar

`Avatar` stands for a person or an account: the initials of `name`, an `icon`, or a
picture through `image` (an `AvatarImage`, which handles loading and failure).
Without a picture, leave `image` out. Keep passing `name` in every form: it is the
accessible name, and without it the avatar is decorative. `shape="square"` stands
for a group, a team or an organisation, among people. Display-only like `Badge`: a
pressable avatar is a `PressableBox` (or an `AppHeaderAccount`,
alouette-app-shell/SKILL.md) around one.

```tsx
import { Avatar, AvatarImage } from "alouette";

<Avatar name="Ada Lovelace" />          {/* AL */}
<Avatar size="lg" accent="info" icon={<UserRegularIcon />} />
<Avatar variant="enabled" name="Ada Lovelace" />
<Avatar name="Ada Lovelace" image={<AvatarImage src={person.avatarUrl} />} />
<Avatar
  shape="square"
  name="Checkout"
  image={team.avatarUrl ? <AvatarImage src={team.avatarUrl} /> : undefined}
/>
```

## Indicator

`Indicator` pins a `count` or a `dot` over the corner of the one element it wraps
(an `IconButton`, an `Avatar`, a thumbnail, an `Icon`), without changing its size or
the layout around it. A `Badge` sits in the flow, beside what it labels. A `NavBarItem`
or a `SidebarNavItem` takes its own `count` instead (alouette-navigation/SKILL.md).

```tsx
import { Avatar, IconButton, Indicator } from "alouette";

// A button named "Notifications, 3 unread".
<Indicator count={unread} label={t("notifications.unread", { count: unread })}>
  <IconButton
    aria-label="Notifications"
    icon={<BellRegularIcon />}
    onPress={openNotifications}
  />
</Indicator>;

<Indicator dot accent="success" placement="bottom-end" label="Online">
  <Avatar name="Ada Lovelace" />
</Indicator>;
```

- `label` says what the mark means, with the count in full (`max` only caps the
  digits: `99+`). It joins the child's `aria-label` when it has one, and is announced
  after the child otherwise. Keep the child's own name free of it. Inside a pressable
  with an `aria-label` of its own, that name has to say it.
- Nothing shows at 0, unless `showZero`: pass `count` and `dot` as they are rather
  than mounting the `Indicator` conditionally, which would remount the child.
- `accent` defaults to the inherited one. `danger` is for what went wrong, `success`
  for online.
- `ringClassName` is the ground behind the child, cut around the mark: `bg-surface`
  (a card) by default, `bg-highlight` in an `AppHeader` or a `Modal`, `bg-screen` on
  the page.
- `shape="square"` for a child that is not round: an `Avatar shape="square"`, a
  `rounded-xs` thumbnail, a bare `Icon` (a `dot` there, digits would cover the glyph).
- The mark overhangs the child, and `surface` clips: a child at the edge of a card
  needs `surface-xxs` around a dot or one digit, `surface-sm` around `99+`. On a small
  button, `max={9}` keeps the glyph readable.

## Bullet

`Bullet` is one row of an icon-led list: a leading `icon` tinted `text-accent`
and the text as `children`. It takes no `accent` of its own — it reads the
nearest scope, so accent a whole list by accenting its container. Stack rows in a
`View` and choose the gap yourself.

```tsx
import { Bullet, View } from "alouette";
import { CheckCircleRegularIcon } from "alouette-icons/phosphor-icons/CheckCircle";

<View className="gap-xs">
  <Bullet icon={<CheckCircleRegularIcon />}>Consistent UI</Bullet>
  <Bullet icon={<CheckCircleRegularIcon />}>Accessible</Bullet>
</View>;
```

## Code, CodeBlock, Blockquote and Citation

`Code` is an inline fragment that inherits the size of its text; `CodeBlock` is the
block form, scrolling long lines (or wrapping them with `wrap`), with
`variant="flat"` inside a raised surface. `Blockquote` is a quoted excerpt whose
children are inline text; `BlockquoteFrame` holds block content. `Citation` is the
attribution, a link when given `href`. A copy action is an `IconButton` beside the
block, never a pressable around it.

```tsx
import { Blockquote, Citation, Code, CodeBlock, Paragraph } from "alouette";

<Paragraph>
  Run <Code>pnpm --filter alouette build:css</Code> after editing the palette.
</Paragraph>;
<CodeBlock title="theme.ts">{snippet}</CodeBlock>;
<Blockquote accent="brand" citation={<Citation>Le Guin</Citation>}>
  Light is the left hand of darkness.
</Blockquote>;
```

When to `wrap`, `variant`, `BlockquoteFrame` and `Citation`'s link:
[references/code-and-quotes.md](references/code-and-quotes.md).

## Disclosure

`Disclosure` shows or hides its children under a caret row. Its `label` is
inline text naming the trigger (nested `Text` and `Code` runs, **never a link**).
A markdown `<details>`: [references/disclosure.md](references/disclosure.md).

## EditableItem and EditableSection

Two read-only displays carrying an edit affordance: `EditableItem` for one labelled
value, `EditableSection` for a titled section whose value spans several lines. Both
own **no** editor and no state: they call `onEdit`.

```tsx
<EditableItem
  label="Display name"
  summary={<Badge accent="brand">Ada Lovelace</Badge>}
  editAriaLabel="Edit display name"
  onEdit={openEditor}
/>;

<EditableSection
  className="surface"
  title="Event details"
  titleBadge={<Badge accent="brand">12 August 2026</Badge>}
  editAriaLabel="Edit event details"
  onEdit={openEditor}
>
  <Paragraph className="text-sm">An evening of readings…</Paragraph>
</EditableSection>;
```

When the editor is a modal form, use `FormEditableItem` /
`FormEditableSection` (alouette-forms/SKILL.md) rather than wiring `onEdit`
yourself. Props and how to choose between the two:
[references/editable-displays.md](references/editable-displays.md).

## Common Mistakes

### MEDIUM Passing className to Badge

Wrong:

```tsx
<Badge className="ml-xs bg-blue-500">New</Badge>
```

Correct:

```tsx
<Box className="ml-xs">
  <Badge accent="info">New</Badge>
</Box>
```

Appearance comes from `accent` + `variant`; spacing and placement come from the
parent.

### HIGH Positioning a Badge over another element

Wrong:

```tsx
<View className="relative">
  <IconButton aria-label="Notifications" icon={<BellRegularIcon />} />
  <View className="absolute -top-xxs -right-xxs">
    <Badge size="sm">{unread}</Badge>
  </View>
</View>
```

Correct:

```tsx
<Indicator count={unread} label={`${unread} unread`}>
  <IconButton aria-label="Notifications" icon={<BellRegularIcon />} />
</Indicator>
```

The number is read alone, away from the button, and the badge takes the press.

### MEDIUM Hand-rolling a pill with Box + Text

Wrong:

```tsx
<Box className="rounded-full bg-green-100 px-xs py-xxs">
  <Text className="text-xs">Paid</Text>
</Box>
```

Correct:

```tsx
<Badge accent="success" size="sm">
  Paid
</Badge>
```

A manual pill follows neither the mode nor the accent.

### HIGH Wrapping a display-only component in a Link or Pressable

`Badge`, `Bullet` and an `EditableItem` `summary` are display-only; wrapping one
to make it interactive is forbidden — see alouette-styling/SKILL.md for the rule.
On native it is also broken layout: an expo Router `<Link>` without `asChild`
renders a `Text`, which cannot contain the `View` these components render.

Wrong:

```tsx
<Link href={ticket.url}>
  <Badge>{ticket.key}</Badge>
</Link>
```

Correct — the link beside the badge it labels, or inside the `Bullet` text:

```tsx
<View className="flex-row gap-xs items-center">
  <ExternalLinkText size="sm" href={ticket.url} text={ticket.key} />
  {ticket.status ? <Badge size="sm">{ticket.status}</Badge> : null}
</View>

<Bullet icon={<FileRegularIcon />}>
  <ExternalLinkText href={doc.url} text={doc.title} />
</Bullet>
```

When the pressable target must itself be a pill, build the chip with
`PressableBox` (alouette-actions) rather than nesting a `Badge` in a link.

### HIGH Hand-rolling the label + value + pencil row

Wrong:

```tsx
<View className="flex-row items-center justify-between">
  <View className="flex-row items-center gap-sm">
    <Text className="font-body-bold text-md">Display name</Text>
    <Badge>{name}</Badge>
  </View>
  <IconButton
    size="sm"
    icon={<PencilSimpleRegularIcon />}
    onPress={openEditor}
  />
</View>
```

Correct:

```tsx
<EditableItem
  label="Display name"
  summary={<Badge>{name}</Badge>}
  editAriaLabel="Edit display name"
  onEdit={openEditor}
/>
```

The hand-rolled row usually forgets the edit button's `aria-label`.

### MEDIUM Pinning a size on inline Code

Wrong:

```tsx
<Paragraph className="text-xl">
  Run <Code className="text-sm">build:css</Code> first.
</Paragraph>
```

Correct:

```tsx
<Paragraph className="text-xl">
  Run <Code>build:css</Code> first.
</Paragraph>
```

A fixed size makes the fragment jump out of the line.

### MEDIUM Hand-rolling a code block with a lowered surface + Text

Wrong:

```tsx
<Box className="surface lowered">
  <Text className="font-mono text-sm">{snippet}</Text>
</Box>
```

Correct:

```tsx
<CodeBlock title="theme.ts">{snippet}</CodeBlock>
```

The hand-rolled block wraps long lines, and loses the indentation and the code
semantics on web. To wrap on purpose, pass `wrap`.

See also: alouette-live-lists/SKILL.md for a list of rows that updates in real time.
