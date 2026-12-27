---
name: alouette-forms
description: >
  Validated forms over react-hook-form. Form owns the instance and passes its
  control down, so the form type is written once and every field's value type
  is inferred; FormField labels one field, renders any input through render and
  reports its error; FormFieldArray repeats a group of fields with its own add
  and remove; FormSubmitButton shows every submission of its Form (spinner,
  success, inline error), from its own press or from a key in a field, and sits
  in a DecisionBar beside Cancel; SimpleVForm is the
  vertical-stack shortcut. FormEditableItem and FormEditableSection edit a row
  or a section in a modal owning its own Form, so cancelling is an unmount,
  never a restore. The controls themselves are alouette-inputs. Load when
  building a form with validation or a submit button, submitting it with the
  return key or another control, a repeatable list of fields, or an
  edit-in-a-modal row.
sources:
  - packages/alouette/src/ui/forms/Form.tsx
  - packages/alouette/src/ui/forms/FormField.tsx
  - packages/alouette/src/ui/forms/FormItem.tsx
  - packages/alouette/src/ui/forms/FormFieldArray.tsx
  - packages/alouette/src/ui/forms/FormSubmitButton.tsx
  - packages/alouette/src/ui/forms/SimpleVForm.tsx
  - packages/alouette/src/ui/forms/FormEditableItem.tsx
  - packages/alouette/src/ui/forms/FormEditableSection.tsx
  - packages/alouette/src/ui/forms/useFormEditorModal.tsx
  - packages/alouette/src/ui/forms/FormField.stories.tsx
  - packages/alouette/src/ui/forms/FormSubmitButton.stories.tsx
  - packages/alouette/src/ui/forms/SimpleVForm.stories.tsx
  - packages/alouette/src/ui/forms/FormFieldArray.stories.tsx
  - packages/alouette/src/ui/forms/FormEditableItem.stories.tsx
  - packages/alouette/src/ui/forms/FormEditableSection.stories.tsx
---

This skill builds on alouette-inputs (the controls a field renders) and
alouette-actions (the ActionButton lifecycle the submit button reuses). Read
them first.

# alouette — Forms

[react-hook-form](https://react-hook-form.com) underneath: `Form` owns the
form instance and hands `{ control, submit, requestSubmit, submission }` to its
subtree, `FormField` binds
one field to a labelled, error-aware row and renders any input — the controls
of alouette-inputs/SKILL.md — and the submit button reuses the async-action
lifecycle.

`control` is how the types flow, exactly as in react-hook-form's own
`Controller`: write the form type **once** on `<Form<Values>>`, then pass its
`control` to each field. The field infers the form type from the control and its
own value type from `name`, so `field.value` is that one field's type — never a
union of every field, and never a per-field type argument.

```tsx
<Form<Values> … render={({ control }) => <FormField control={control} name="age" … />} />
//                                       field.value is Values["age"], inferred
```

## Validated forms

`SimpleVForm` is the common case: a vertical stack of fields plus a trailing
submit button.

```tsx
import {
  SimpleVForm,
  FormField,
  InputText,
  FormValidationError,
} from "alouette";

interface Values {
  name: string;
  email: string;
}

function submitErrorToMessage(error: unknown): string {
  if (error instanceof FormValidationError)
    return "Please fix the errors above.";
  return error instanceof Error ? error.message : "Something went wrong.";
}

<SimpleVForm<Values>
  submitExpectedDurationMs={1_000}
  defaultValues={{ name: "", email: "" }}
  submitLabel="Submit"
  submitErrorToMessage={submitErrorToMessage}
  onSubmit={async (values) => saveToServer(values)}
  render={({ control }) => (
    <FormField
      control={control}
      name="name"
      label="Name"
      required="Name is required."
      render={({ field, labelId, describedBy, invalid, required }) => (
        <InputText
          ref={field.ref}
          value={field.value}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-required={required}
          invalid={invalid}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  )}
/>;
```

### FormField wiring

`FormField` renders any input through `render` — it is not tied to `InputText`.
The rendered input must wire the `field` bindings and `FormItem`'s state:

- `control={control}` — from the enclosing `Form`'s `render` params; types `name`
  and `field.value`.
- `ref={field.ref}` — lets pressing the label focus the input (via
  react-hook-form `setFocus`).
- `value={field.value}` / `onChangeText={field.onChange}` / `onBlur={field.onBlur}`.
- `aria-labelledby={labelId}`, `aria-describedby={describedBy}`, `invalid={invalid}`
  and `aria-required={required}` — `FormItem`'s state (label, `details` + error
  ids, danger border + `aria-invalid`, required); every alouette text field and
  select takes them. A choice input takes what ARIA allows on its role
  (alouette-inputs/references/choice-inputs.md, "In a form"): a standalone
  `Checkbox` keeps its own `label`, and a checkbox group takes no
  `aria-required`.

`required` doubles as the empty-field message: `true` shows the marker with no
message (left empty, the field still turns invalid: danger label and star,
`invalid` on the input, no message line); any other `ReactNode` is the message
shown once the field is left empty.
`validate` takes a react-hook-form validator (returns an error string or
`undefined`) and sits beside `required` on the same `FormField`; its `v` is the
field's value type, so a `number` field's validator takes a number without a
cast. For rich/non-string error content, use `renderError`.

The message unfolds under the field and folds away once fixed. While it folds
it is still in the DOM but hidden from assistive tech: a browser test waits for
both ends (`waitFor(() => expect(message).toBeVisible())`, then
`waitFor(() => expect(screen.queryByText(…)).toBeNull())`).

```tsx
validate={(v) => (/^[^@]+@[^@]+$/.test(v) ? undefined : "Enter a valid email.")}
```

### Custom layout with Form

When the layout isn't a plain vertical stack, use `Form` directly: `render`
receives `{ control, submit, submission }`, and a `FormSubmitButton` takes
`submit` and `submission`. Fields
split into their own component take a `control: Control<Values>` prop, not
`useFormContext`. Example in
[references/custom-form-layout.md](references/custom-form-layout.md).

### Repeatable item lists and edit-in-a-modal rows

`FormFieldArray` wraps `useFieldArray` and owns the array label, add/remove
buttons and `minSize` padding; `render` gets the item's path prefix (typed
`` `${name}.${number}` ``) and composes its own `FormField`s from it.
`FormEditableItem` (an `EditableItem` row) and `FormEditableSection` (an
`EditableSection` section, for a value of several lines) share one editor: a
modal owning **its own** `Form`, mounted per open — so cancelling is an unmount,
not a restore — and one editor prop set, exported as `FormEditorProps`. All
three are detailed in
[references/field-arrays-and-editable-rows.md](references/field-arrays-and-editable-rows.md).

### Submit lifecycle

A submission starts from `submit()` or `requestSubmit()`. The `Form` follows
each one and hands where it stands as `submission`; a `FormSubmitButton` given it shows the
spinner / success / failed overlay and the inline error of `ActionButton`,
whatever started the submission. It requires
`expectedDurationMs` (`SimpleVForm` and the `FormEditable*` components take it
as `submitExpectedDurationMs`), the order of magnitude in ms the submission
should take, which paces the spinner. `submit()` rejects
with `FormValidationError` when fields are invalid (nothing was submitted), so
`errorToMessage` can render "fix the errors above" distinctly from a real
`onSubmit` failure.

Source: packages/alouette/src/ui/forms/Form.tsx; ui/forms/FormSubmitButton.tsx

### Submitting from another gesture

alouette binds no gesture besides the button's press. The return key of a
field, a menu item or a second control calls `requestSubmit`, and the button
shows that submission as its own:

```tsx
<Form<Values>
  defaultValues={{ code: "" }}
  onSubmit={async (values) => redeem(values)}
  render={({ control, submit, requestSubmit, submission }) => (
    <>
      <FormField
        control={control}
        name="code"
        label="Code"
        required="Enter the code."
        render={({ field, labelId, describedBy, invalid, required }) => (
          <InputText
            ref={field.ref}
            value={field.value}
            aria-labelledby={labelId}
            aria-describedby={describedBy}
            aria-required={required}
            invalid={invalid}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={requestSubmit}
          />
        )}
      />
      <FormSubmitButton
        expectedDurationMs={1_000}
        label="Redeem"
        errorToMessage={submitErrorToMessage}
        submission={submission}
        onPress={submit}
      />
    </>
  )}
/>
```

- `requestSubmit()` returns nothing: the form handles the rejection and the
  button renders it. `submit()` returns the promise, for a caller acting once
  the submission is done.
- While a submission is pending, neither calls `onSubmit` again, so a repeated
  key submits nothing.
- A key is read on the field itself (`onSubmitEditing`, `onKeyPress`): on web
  a `TextInput` stops its `keydown` from bubbling to a `View` around it.
- `SimpleVForm` and the `FormEditable*` modals pass `submission` to their own
  button, and hand `requestSubmit` to `render` for such a gesture.

Source: packages/alouette/src/ui/forms/FormSubmitButton.stories.tsx; ui/forms/SimpleVForm.stories.tsx

Next to a Cancel, the submit button goes in a `DecisionBar`
(alouette-actions), inline as in a modal, so every form orders its actions the
same way:

```tsx
<DecisionBar
  dismissText="Cancel"
  onDismiss={close}
  primary={
    <FormSubmitButton
      expectedDurationMs={1_000}
      label="Save"
      errorToMessage={toMessage}
      submission={submission}
      onPress={submit}
    />
  }
/>
```

`mode` defaults to `"onTouched"`. An exception thrown from `onSubmit` rejects
`submit()` and lands in `submission.error`, which the `FormSubmitButton`
renders; pass `onSubmitError` to `Form` only if you need to observe it
elsewhere.

## Common Mistakes

### HIGH Omitting control, or writing the form type on every FormField

Wrong:

```tsx
<Form<Values> render={() => <FormField<Values> name="name" ... />} />
```

Correct:

```tsx
<Form<Values> render={({ control }) => <FormField control={control} name="name" ... />} />
```

`control` is required and is the only inference site: it types `name` against the
form and makes `field.value` that one field's type. Writing `FormField<Values>`
instead is an arity error (`TName` has no default) — deliberately, because an
explicit type argument would block `TName` from ever being inferred from `name`
and degrade `field.value` to a union of every field in the form. Reaching for
`useFormContext` to avoid threading `control` gets you the same union.

Source: packages/alouette/src/ui/forms/FormField.tsx; ui/forms/Form.tsx

### HIGH Naming FormField's input function `children` instead of `render`

Wrong:

```tsx
<FormField control={control} name="name" label="Name">{({ field }) => <InputText ... />}</FormField>
```

Correct:

```tsx
<FormField control={control} name="name" label="Name"
  render={({ field, labelId }) => <InputText ... />} />
```

The input is supplied through the `render` prop, not children — a function child
is ignored.

Source: packages/alouette/src/ui/forms/FormField.tsx

### HIGH Forgetting field.ref or FormItem's render params on the input

Wrong:

```tsx
render={({ field }) => <InputText value={field.value} onChangeText={field.onChange} />}
```

Correct:

```tsx
render={({ field, labelId, describedBy, invalid, required }) => (
  <InputText ref={field.ref} value={field.value} aria-labelledby={labelId}
    aria-describedby={describedBy} aria-required={required} invalid={invalid}
    onChangeText={field.onChange} onBlur={field.onBlur} />
)}
```

Without `field.ref`, pressing the label can't focus the input and `setFocus`
no-ops; without `aria-labelledby` the input has no accessible name; without
`invalid` / `describedBy` a field in error keeps a neutral border under its red
label and a screen reader never links the message to it.

Source: packages/alouette/src/ui/forms/FormField.tsx; ui/forms/FormItem.tsx

### MEDIUM Omitting errorToMessage or hardcoding an English default

Wrong:

```tsx
<FormSubmitButton expectedDurationMs={1_000} label="Save" submission={submission} onPress={submit} /> {/* errorToMessage missing */}
```

Correct:

```tsx
<FormSubmitButton
  expectedDurationMs={1_000}
  label="Save"
  submission={submission}
  onPress={submit}
  errorToMessage={submitErrorToMessage}
/>
```

`errorToMessage` is required (not defaulted) because a library default could only
be a hardcoded, untranslatable string. Handle `FormValidationError` inside it to
distinguish invalid fields from a genuine submit failure.

Source: packages/alouette/src/ui/forms/FormSubmitButton.tsx; ui/forms/Form.tsx

### MEDIUM Reimplementing the submit button's loading state

Wrong: a raw `Button` with manual `isSubmitting` + `disabled` around `submit`.

Correct: `FormSubmitButton` (or `SimpleVForm`, which adds it for you) with the
form's `submission`: the `Form` derives loading/success/failed from each
submission, as an `ActionButton` does from a press.

Source: packages/alouette/src/ui/forms/FormSubmitButton.tsx; ui/forms/Form.tsx

### HIGH A FormSubmitButton without the form's submission

Wrong:

```tsx
<FormSubmitButton
  expectedDurationMs={1_000}
  label="Save"
  errorToMessage={toMessage}
  onPress={submit}
/>
```

Correct: the same with `submission={submission}`, from the `Form`'s `render`.

Without it the button shows only its own presses: a submission started by the
return key shows no spinner and its failure is rendered nowhere.

Source: packages/alouette/src/ui/forms/FormSubmitButton.tsx

### HIGH Another gesture that runs the action itself

Wrong:

```tsx
<InputText onSubmitEditing={() => void redeem(values)} … />
```

Correct: `onSubmitEditing={requestSubmit}` (see Submitting from another
gesture).

Calling the work directly skips validation, shows nothing on the button and
runs again on a repeated key.

Source: packages/alouette/src/ui/forms/Form.tsx

### MEDIUM Mapping a data array of fields instead of FormFieldArray

Wrong:

```tsx
{fields.map((f, i) => (
  <FormField key={i} control={control} name={`guests.${i}.value`} ... />
))}
<Button text="Add" onPress={() => setFields([...fields, {}])} />
```

Correct: `FormFieldArray` (see above).

Hand-rolled array state drifts from react-hook-form's own field array (stale
indices on remove, no stable `key`, no built-in add/remove affordances).
`FormFieldArray` wraps `useFieldArray` and supplies the label, indentation,
and add/remove buttons; `render` only supplies each item's own fields.

Source: packages/alouette/src/ui/forms/FormFieldArray.tsx

### HIGH Editing a field of the screen's form inside the modal, then restoring on cancel

Wrong:

```tsx
const { field } = useController<Values, "diet">({ name: "diet" });
const [editedFrom, setEditedFrom] = useState(field.value);

<IconButton onPress={() => { setEditedFrom(field.value); setEditing(true); }} … />
<Modal visible={editing} onClose={() => { field.onChange(editedFrom); setEditing(false); }}>
  <DietFields />   {/* FormFields of the *screen's* form */}
</Modal>
```

Correct: `<FormEditableItem defaultValues={{ diet }} onSubmit={save}
render={({ control }) => <DietFields control={control} />} />` (see above) — the
fields bind to the modal Form's own `control`, not to the screen's.

Binding the modal's fields to the surrounding form mutates shared state on every
keystroke, which is why the value then has to be snapshotted on open and restored
on cancel. `FormEditableItem` mounts a **separate** `Form` per open, seeded from
`defaultValues`: cancel is an unmount, and the row keeps showing the last saved
value with no restore logic. `FormEditableSection` is the same mechanism for a
whole section.

Source: packages/alouette/src/ui/forms/useFormEditorModal.tsx
