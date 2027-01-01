---
name: alouette-data
description: >
  Show a value the app already holds: Badge (status, count or category pill),
  Avatar, Bullet, Stat (one key figure and how it moved), EditableInline (a
  value which is its own edit button), EditableItem and EditableSection (a value
  behind an edit button), Code and CodeBlock, Kbd (a key or a keyboard
  shortcut), Blockquote and Citation, Disclosure (collapsible content). Load
  when showing a status chip, an icon list, an avatar, a dashboard of KPIs or
  metrics, a value or section with an edit affordance, code, a shortcut hint, a
  quote, or collapsible details. A markdown text is alouette-markdown, a
  chart, a total and its parts or a legend alouette-charts.
sources:
  - packages/alouette/src/ui/data/Badge.tsx
  - packages/alouette/src/ui/data/Badge.stories.tsx
  - packages/alouette/src/ui/data/EditableInline.tsx
  - packages/alouette/src/ui/data/EditableInline.stories.tsx
  - packages/alouette/src/ui/data/EditableItem.tsx
  - packages/alouette/src/ui/data/EditableItem.stories.tsx
  - packages/alouette/src/ui/containers/EditableSection.tsx
  - packages/alouette/src/ui/containers/EditableSection.stories.tsx
  - packages/alouette/src/ui/data/Bullet.tsx
  - packages/alouette/src/ui/data/Bullet.stories.tsx
  - packages/alouette/src/ui/data/Code.tsx
  - packages/alouette/src/ui/data/CodeBlock.tsx
  - packages/alouette/src/ui/data/Kbd.tsx
  - packages/alouette/src/ui/data/Kbd.web.tsx
  - packages/alouette/src/ui/data/kbdSymbolIcons.ts
  - packages/alouette/src/ui/data/resolveKbdKey.ts
  - packages/alouette/src/ui/data/Blockquote.tsx
  - packages/alouette/src/ui/data/Citation.tsx
  - packages/alouette/src/ui/data/Avatar.tsx
  - packages/alouette/src/ui/data/AvatarImage.tsx
  - packages/alouette/src/ui/containers/Disclosure.tsx
  - packages/alouette/src/ui/data/Stat.tsx
  - packages/alouette/src/ui/data/StatTrend.tsx
  - packages/alouette/src/ui/data/statTrendAriaLabel.ts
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

## Stat

`Stat` is one key figure of a dashboard: its `label`, its `value`, and a
`StatTrend` for how it moved. It draws no surface, so put it in a card or
straight in a header.

```tsx
import { Box, Stat, StatTrend } from "alouette";

<Box className="surface">
  <Stat
    label="Churn"
    value="1.8%"
    trend={
      <StatTrend
        direction="down"
        sentiment="positive"
        label="0.4 pts vs last month"
      />
    }
  />
</Box>;
```

- `sentiment` says whether the move is good news, whatever its `direction`. It
  defaults to `neutral`: set it, or a rising revenue stays gray.
- A `value` passed as a number animates when it changes but is shown as is: pass
  the app's `locale` for its decimal separator (`2,5` with `fr-FR`), and a
  formatted string for thousands, a currency or a percentage. A long figure
  in a narrow card wants a compact format (`48.3M`) or a smaller
  `valueClassName` (`"text-xl"`).
- `loading` holds the height of the value, and of the trend only when one is
  passed: `trend={<StatTrend direction="flat" label="" />}` until it is known. To
  refresh a figure already on screen, leave `loading` off.
- `value` is required unless `loading` is `true`: spread
  `{...(data ? { value: data.count } : { loading: true })}` when it comes later.
- `trendPlacement="end"` puts the trend on the line of the figure. Give the
  `StatTrend` a `size` (`sm` by default, up to `xl`) that goes with a large
  `valueClassName`.
- Under a heading that already names the figure, replace `label` with
  `aria-labelledby`, the `id` of that heading. Only web links the two: put the
  heading right before the `Stat`, so that native reads it first.
- The trend is spoken in English ("down 0.4 pts vs last month, positive"):
  translate it with `formatAriaLabel`.

A grid is plain classes, one column on a phone, then two by two, then four in a row:

```tsx
<View className="flex-row flex-wrap gap-md">
  <Box className="surface grow basis-full sm:basis-[45%] lg:basis-0">
    <Stat label="Projects" value={12} />
  </Box>
  {/* three more */}
</View>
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

## Kbd

`Kbd` shows a key, or a shortcut with one cap per key, inside a sentence or at the
end of a row. It binds nothing: the app listens to the keyboard itself. `children`
is the text of one key, shown as it is. `keys` is a shortcut, and draws `Mod`,
`Control`, `Alt`, `Shift`, `Enter` and the arrows as the user's platform prints
them: `Mod` is Command on Apple platforms and Ctrl elsewhere.

```tsx
import { Kbd, Paragraph } from "alouette";

<Paragraph>
  Press <Kbd keys={["Mod", "K"]} /> to search and <Kbd>Esc</Kbd> to close.
</Paragraph>;
```

- `keyLabels` translates the key names, by the resolved key:
  `{ Command: "Commande", Control: "Strg" }`. Symbols are read aloud by these
  names.
- `platform="apple" | "other"` forces a keyboard, for a page documenting both.
- Inside a `Text` it follows the size of that text: give it no size class. On
  native the keys are then named in words, without a border.
- At the end of a row the shortcut is secondary to the label: give it
  `className="text-muted"`.
- `Tooltip`'s `content` is plain text and takes no `Kbd`.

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
yourself.

A short value alone, edited where it stands (a page title, a name, a date), is an
`EditableInline`: the value is the button. Its ground shows on hover, its pencil on
hover and keyboard focus.

```tsx
<EditableInline editAriaLabel={`Edit name, ${name}`} onEdit={startEditing}>
  <Text>{name}</Text>
</EditableInline>
```

Props and how to choose between the three:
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
