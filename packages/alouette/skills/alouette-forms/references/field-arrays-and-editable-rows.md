# alouette — Field arrays & edit-in-a-modal rows and sections

`FormFieldArray` takes `control` from the enclosing `Form`; the two editable displays
own their form and take none.

## Repeatable item lists with FormFieldArray

`render` gets the item's path prefix, typed `` `${name}.${number}` ``, and composes its
own `FormField`s from it: directly for a raw value, or via `${name}.fieldName` for an
object item.

```tsx
<FormFieldArray
  control={control}
  name="guests"
  label="Guests"
  emptyValue={{ value: "" }}
  minSize={1}
  addLabel="Add guest"
  render={({ name, label }) => (
    <FormField
      control={control}
      name={`${name}.value`}
      label={label}
      required="Guest name is required."
      render={...}
    />
  )}
/>
```

The sub-path needs no cast. `name` accepts arrays of primitives too
(`guests: string[]`, `emptyValue=""`). The leading `minSize` items cannot be removed.

## Edit-in-a-modal rows with FormEditableItem

An `EditableItem` row (alouette-data/SKILL.md) whose editor is a modal with its own
`Form`, reseeded from `defaultValues` on every open.

```tsx
<FormEditableItem<Values>
  submitExpectedDurationMs={1_000}
  label="Display name"
  summary={<Badge accent="brand">{displayName}</Badge>}
  editAriaLabel="Edit display name"
  cancelLabel="Cancel"
  submitLabel="Save"
  submitErrorToMessage={submitErrorToMessage}
  defaultValues={{ displayName }}
  onSubmit={async (values) => saveToServer(values)}
  render={({ control }) => (
    /* the fields — an InputText FormField, wired as in the skill */
    <FormField control={control} name="displayName" label="Name"
      required="A name is required." render={...} />
  )}
/>
```

`render` hands the fields the **inner** form's `control`. The Cancel / Save footer is
built for you. The modal's `title` defaults to `label`. It closes only once
`onSubmit` resolves; a failure keeps it open with the error on the submit button.

## Edit-in-a-modal sections with FormEditableSection

The same editor over an `EditableSection`, for a titled section of several lines. The
read-only body stays `children`: only the fields go through `render`.

```tsx
<FormEditableSection<Values>
  submitExpectedDurationMs={1_000}
  className="surface"
  title="Event details"
  titleBadge={<Badge accent="brand">{date}</Badge>}
  details="The date, and what guests see before coming."
  editAriaLabel="Edit event details"
  cancelLabel="Cancel"
  submitLabel="Save"
  submitErrorToMessage={submitErrorToMessage}
  defaultValues={{ date, notes }}
  onSubmit={async (values) => saveToServer(values)}
  render={({ control }) => (
    <View className="gap-m">
      <FormField control={control} name="date" label="Date"
        required="A date is required." render={...} />
      <FormField control={control} name="notes" label="Before you come" render={...} />
    </View>
  )}
>
  <Paragraph className="text-muted text-sm">{notes}</Paragraph>
</FormEditableSection>
```

`title` is the section's; the modal's are `modalTitle` (defaults to `title`) and
`modalSize`.
