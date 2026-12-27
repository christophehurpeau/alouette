---
name: alouette-forms
description: >
  Validated forms over react-hook-form: Form or SimpleVForm, FormField around
  any input, Fieldset for a named group of related fields, FormFieldArray for a
  repeatable group, FormSubmitButton,
  FormEditableItem and FormEditableSection to edit a row or a section in a
  modal. Load when building a form with validation or a submit button,
  submitting it with the return key, sections of fields in a long form, a
  repeatable list of fields, or an
  edit-in-a-modal row. The controls themselves are alouette-inputs.
sources:
  - packages/alouette/src/ui/forms/Form.tsx
  - packages/alouette/src/ui/forms/FormField.tsx
  - packages/alouette/src/ui/forms/FormItem.tsx
  - packages/alouette/src/ui/forms/Fieldset.tsx
  - packages/alouette/src/ui/forms/FormFieldArray.tsx
  - packages/alouette/src/ui/forms/FormSubmitButton.tsx
  - packages/alouette/src/ui/forms/SimpleVForm.tsx
  - packages/alouette/src/ui/forms/FormEditableItem.tsx
  - packages/alouette/src/ui/forms/FormEditableSection.tsx
  - packages/alouette/src/ui/forms/useFormEditorModal.tsx
  - packages/alouette/src/ui/forms/FormField.stories.tsx
  - packages/alouette/src/ui/forms/FormSubmitButton.stories.tsx
  - packages/alouette/src/ui/forms/SimpleVForm.stories.tsx
  - packages/alouette/src/ui/forms/Fieldset.stories.tsx
  - packages/alouette/src/ui/forms/FormFieldArray.stories.tsx
  - packages/alouette/src/ui/forms/FormEditableItem.stories.tsx
  - packages/alouette/src/ui/forms/FormEditableSection.stories.tsx
---

This skill builds on alouette-inputs (the controls a field renders) and
alouette-actions (the ActionButton lifecycle the submit button reuses). Read
them first.

# alouette — Forms

[react-hook-form](https://react-hook-form.com) underneath. Write the form type
**once** on `<Form<Values>>`, then pass the `control` it hands to `render` to each
field: `field.value` is then typed from `name`.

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

- `control={control}`, from the enclosing `Form`'s `render` params.
- `ref={field.ref}`: pressing the label then focuses the input.
- `value={field.value}` / `onChangeText={field.onChange}` / `onBlur={field.onBlur}`.
- `aria-labelledby={labelId}`, `aria-describedby={describedBy}`, `invalid={invalid}`
  and `aria-required={required}`. Choice inputs differ slightly
  (alouette-inputs/references/choice-inputs.md, "In a form").

`required` doubles as the empty-field message: `true` shows the marker with no
message, any other `ReactNode` is the message. `validate` takes a react-hook-form
validator (returns an error string or `undefined`), its `v` typed as the field's
value. For non-string error content, use `renderError`.

The message animates in and out: a browser test waits for it with `waitFor`.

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

### Groups of related fields

A long form is cut into `Fieldset`s, directly in the form's stack. The legend names
the group for assistive tech, which a `SectionTitle` above the fields does not.

```tsx
<SimpleVForm<Values>
  …
  render={({ control }) => (
    <>
      <Fieldset legend="Billing address" description="Printed on the invoice.">
        <FormField control={control} name="street" label="Street" … />
        <FormField control={control} name="city" label="City" … />
      </Fieldset>
      <Fieldset legend="Notifications">…</Fieldset>
    </>
  )}
/>
```

- It stacks its fields and keeps its distance from what follows: no gap to add, no
  card around it. As the last block of a container with its own padding, pass
  `className="pb-0"`.
- A single `RadioGroup` or `CheckboxGroup` needs none: its `FormField` label already
  names the group.
- It has no `disabled`, unlike the HTML element: disable each input, and the submit
  button.

### Repeatable item lists and edit-in-a-modal rows

`FormFieldArray` wraps `useFieldArray` and owns the array label, add/remove
buttons and `minSize` padding. `FormEditableItem` (an `EditableItem` row) and
`FormEditableSection` (an `EditableSection`, for a value of several lines) edit in a
modal owning **its own** `Form`. All three:
[references/field-arrays-and-editable-rows.md](references/field-arrays-and-editable-rows.md).

### Submit lifecycle

`FormSubmitButton` shows the state of the `submission` it is given, whatever
started it, and its inline error. `expectedDurationMs` (`submitExpectedDurationMs`
on `SimpleVForm` and the `FormEditable*` components) is the order of magnitude of
the submission (alouette-actions). `submit()` rejects with `FormValidationError`
when fields are invalid, so `errorToMessage` can tell "fix the errors above" from a
real `onSubmit` failure.

### Submitting from another gesture

No gesture besides the button's press submits by default. The return key of a
field, a menu item or a second control calls `requestSubmit`:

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
- While a submission is pending, neither calls `onSubmit` again.
- On web, read a key on the field itself (`onSubmitEditing`, `onKeyPress`): it does
  not bubble to a `View` around it.
- `SimpleVForm` and the `FormEditable*` modals hand `requestSubmit` to `render`.

Next to a Cancel, the submit button goes in a `DecisionBar`
(alouette-actions):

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

Pass `onSubmitError` to `Form` only to observe a failure elsewhere: the
`FormSubmitButton` already renders it.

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

An explicit type argument, or `useFormContext`, degrades `field.value` to a union of
every field in the form.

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

A function child is ignored.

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

Without them the input has no accessible name, and a field in error keeps a neutral
border under its red label.

### MEDIUM Reimplementing the submit button's loading state

Wrong: a raw `Button` with manual `isSubmitting` + `disabled` around `submit`.

Correct: `FormSubmitButton` with the form's `submission`, or `SimpleVForm`, which
adds it for you.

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

### HIGH Another gesture that runs the action itself

Wrong:

```tsx
<InputText onSubmitEditing={() => void redeem(values)} … />
```

Correct: `onSubmitEditing={requestSubmit}` (see Submitting from another
gesture).

Calling the work directly skips validation, shows nothing on the button and
runs again on a repeated key.

### MEDIUM Mapping a data array of fields instead of FormFieldArray

Wrong:

```tsx
{fields.map((f, i) => (
  <FormField key={i} control={control} name={`guests.${i}.value`} ... />
))}
<Button text="Add" onPress={() => setFields([...fields, {}])} />
```

Correct: `FormFieldArray` (see above).

Hand-rolled array state keeps stale indices on remove.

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

Binding the modal's fields to the screen's form mutates shared state on every
keystroke. `FormEditableItem` mounts a separate `Form` per open, so cancelling needs
no restore logic.
