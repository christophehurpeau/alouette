# alouette — EditableItem, EditableSection & EditableInline

In an `EditableItem` and an `EditableSection`, pressing the value or the body does
nothing: the edit button is the only pressable. An `EditableInline` is itself the
button. `editAriaLabel`, the name of the button, is always required.

## EditableItem — one labelled value

A bold `label`, a `summary` node beside it, `details` as muted helper text under
it, and `children` **below** the row for a value too large for `summary`.

```tsx
import { EditableItem, Badge } from "alouette";

<EditableItem
  label="Display name"
  summary={<Badge accent="brand">Ada Lovelace</Badge>}
  details="Shown on your public profile."
  editAriaLabel="Edit display name"
  onEdit={openEditor}
/>;

<EditableItem
  label="Biography"
  editAriaLabel="Edit biography"
  onEdit={openEditor}
>
  <Paragraph>Mathematician and writer…</Paragraph>
</EditableItem>;
```

`summary` is any node: a `Text` reads better than a `Badge` for a plain value.
`variant`, `accent` and `disabled` go to the edit button, never to the row. Inside
an accented surface, pass `variant="soft"`.

## EditableSection — a titled section

The section is a `region` named by its `title`, without the badge. The title is a
heading, level 2 by default: pass `titleLevel` under a deeper heading.

```tsx
<EditableSection
  className="surface"
  title="Event details"
  titleBadge={<Badge accent="brand">12 August 2026</Badge>}
  details="The date, and what guests see before coming."
  editAriaLabel="Edit event details"
  onEdit={openEditor}
>
  <Paragraph className="text-sm">An evening of readings…</Paragraph>
  <Paragraph className="text-muted text-sm">
    The gate closes at 19:00.
  </Paragraph>
</EditableSection>
```

The section brings no material of its own, so the caller picks it with
`className` (alouette-layout/SKILL.md): `surface` for a card, `surface lowered`
on the screen ground only, an outline (`border border-muted rounded-sm p-m`), or
nothing inside a container that already has one. The edit button's own `tonal` /
`filled` / `soft` goes through `editIconVariant`:

```tsx
// Wrong — the section has no variant prop
<EditableSection variant="soft" … />
// Correct
<EditableSection className="surface lowered surface-sm" editIconVariant="soft" … />
```

## EditableInline — a value edited where it stands

The value is the button. Its ground shows on hover, its pencil on hover and
keyboard focus, and the pencil is always visible on native and on a touch screen. The value
keeps the place of a plain text, so an app shows the bare `Text` when it cannot be
edited.

```tsx
<EditableInline
  editAriaLabel={`Edit due date, ${dueDate}`}
  editIcon={<CalendarRegularIcon />}
  onEdit={openCalendar}
>
  <Text>{dueDate}</Text>
</EditableInline>
```

- `editAriaLabel` replaces the content as the name of the button: it holds the
  visible value, else the value is never read.
- `children` is inline content, never a pressable. To truncate it, give the `Text`
  `numberOfLines={1}` and `className="min-w-0 shrink"`.
- `onEdit` usually swaps it for a field, which the app owns with its saving and its
  errors.
- It stands on the screen or a `surface`, not on a `lowered` ground, the tone of
  its hover in light mode.

A heading wraps it, and takes the `aria-label`, which would otherwise be the
button's:

```tsx
<View role="heading" aria-level={1} aria-label={title}>
  <EditableInline editAriaLabel={`Rename ${title}`} onEdit={startRenaming}>
    <Text
      numberOfLines={1}
      className="min-w-0 shrink font-heading-bold text-xl"
    >
      {title}
    </Text>
  </EditableInline>
</View>
```

## Choosing between them, and wiring the editor

Choose by shape, not by size: one value with a label is an `EditableItem`, one
value alone is an `EditableInline`, and a titled section of several blocks is an
`EditableSection`. In a list of settings the edit buttons stay visible:
`EditableItem`.

When the editor is a modal form, use `FormEditableItem` / `FormEditableSection`
(alouette-forms/SKILL.md) instead of wiring `onEdit` yourself — they add the open
state, the `Modal` and its own `Form`, whose fields come through `render` bound
to that inner form's `control`. Reach for the plain components only when the
editor is not a form: navigating to a screen, opening a picker.
