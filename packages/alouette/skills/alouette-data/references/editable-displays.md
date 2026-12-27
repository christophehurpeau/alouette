# alouette — EditableItem & EditableSection

Pressing the value or the body does nothing: the edit button is the only pressable,
and `editAriaLabel`, its name, is required.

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
`className` (alouette-layout/SKILL.md): `surface` for a card, `surface lowered`,
an outline (`border border-muted rounded-sm p-m`), or nothing inside a container
that already has one. The edit button's own `tonal` / `filled` / `soft`
goes through `editIconVariant`:

```tsx
// Wrong — the section has no variant prop
<EditableSection variant="soft" … />
// Correct
<EditableSection className="surface lowered surface-sm" editIconVariant="soft" … />
```

## Choosing between them, and wiring the editor

Choose by shape, not by size: one value with a short summary is an
`EditableItem`; a titled section of several blocks is an `EditableSection`.

When the editor is a modal form, use `FormEditableItem` / `FormEditableSection`
(alouette-forms/SKILL.md) instead of wiring `onEdit` yourself — they add the open
state, the `Modal` and its own `Form`, whose fields come through `render` bound
to that inner form's `control`. Reach for the plain components only when the
editor is not a form: navigating to a screen, opening a picker.
