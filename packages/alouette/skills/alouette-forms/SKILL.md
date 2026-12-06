---
name: alouette-forms
description: >
  Validated forms over react-hook-form. Form owns the instance and passes its
  control down, so the form type is written once and every field's value type
  is inferred; FormField labels one field, renders any input through render and
  reports its error; FormFieldArray repeats a group of fields with its own add
  and remove; FormSubmitButton shows every submission of its Form (spinner,
  success, inline error), whether its press or a call of submit by the app
  started it, and sits in a DecisionBar beside Cancel; SimpleVForm is the
  vertical-stack shortcut. FormEditableItem and FormEditableSection edit a row
  or a section in a modal owning its own Form, so cancelling is an unmount,
  never a restore. The controls themselves are alouette-inputs. Load when
  building a form with validation or a submit button, submitting it from
  another gesture, a repeatable list of fields, or an edit-in-a-modal row.
sources:
  - packages/alouette/src/ui/forms/Form.tsx
  - packages/alouette/src/ui/forms/FormSubmissionContext.ts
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
form instance and hands `{ control, submit }` to its subtree, `FormField` binds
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

## What Form owns

A form whose values are submitted together is a `Form`, never a set of
`useState`s and a `Button`: it owns the three things such a form needs, and
each component below reads them from it.

- **The values.** `defaultValues` seeds the react-hook-form instance **once, at
  mount**: changing the prop later changes nothing. To start again from other
  values (another record, a reset draft), remount the `Form` with a `key`.
  The fields write the values through `control`, and `onSubmit` receives them,
  typed as `Values`.
- **The validation.** `required` / `validate` on each `FormField`, run on
  blur then on change (`mode`, `"onTouched"` by default) and on submit.
- **The submission.** `submit()` is the one way a submission starts. It
  validates, calls `onSubmit` with the values, and returns a promise rejecting
  with `FormValidationError` when a field is invalid (`onSubmit` not called)
  or with what `onSubmit` threw. While one is pending, `submit()` returns it
  rather than submitting again, so a second press or call never runs
  `onSubmit` twice.

`render` receives `{ control, submit }`:

| Param     | Goes to                                                            |
| --------- | ------------------------------------------------------------------ |
| `control` | every `FormField` / `FormFieldArray`, and a field component's prop |
| `submit`  | the `FormSubmitButton`'s `onPress`, or a gesture of the app's own  |

### Starting a submission

Two kinds of gesture submit a form, and the `FormSubmitButton` shows both the
same way (spinner, then success, or the failure under it):

- **Pressing the button**: its `onPress` (normally `submit`) is called. It is
  called for a press **only**.
- **A call of `submit`** by the app, from any other gesture: a key in a
  field, a menu item, a second control. The `FormSubmitButton` follows it;
  its `onPress` is not called.

alouette binds no gesture to `submit` besides the button's press: any other is
the app's, and it calls `submit` — never `onSubmit`'s work, nor the button.
The return key of a single-line field, for example:

```tsx
// The FormSubmitButton shows the failure.
const ignoreShownRejection = (): void => {};

<Form<Values>
  defaultValues={{ code: "" }}
  onSubmit={async (values) => redeem(values)}
  render={({ control, submit }) => (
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
            onSubmitEditing={() => {
              submit().catch(ignoreShownRejection);
            }}
          />
        )}
      />
      <FormSubmitButton
        expectedDurationMs={1_000}
        label="Redeem"
        errorToMessage={submitErrorToMessage}
        onPress={submit}
      />
    </>
  )}
/>;
```

- **`submit` comes from `render`**: a component split out of it takes `submit`
  as a prop beside `control`, which does not carry it. The `submit` in scope
  is that `Form`'s, so in a `FormEditableItem` modal over a screen's `Form`,
  a gesture in the modal submits the modal.
- **A key is read on the field itself** (`onKeyPress`, `onSubmitEditing`),
  not on a wrapper: on web react-native-web's `TextInput` stops its `keydown`
  from bubbling, so a `View` around the fields never sees it. There,
  `onKeyPress` receives the DOM keyboard event, whose modifiers react-native's
  type does not declare; native key events carry none. Call
  `event.preventDefault()` when the key must not also type (a newline in a
  `TextArea`).
- **The promise is the button's**: catch it at the call (the button renders the
  failure, a field error shows under its field), or await it to act once the
  submission is done.
- **Nothing to guard**: while a submission is pending, `submit()` returns it
  instead of calling `onSubmit` again, so a repeated gesture submits nothing.

### Reading the values while editing

A part of the form that depends on what is typed (a field shown for one choice
only, a summary line, a submit disabled until something is written) reads the
value with react-hook-form's `useWatch({ control, name })` in a component that
takes `control`, never by mirroring the field into a `useState`:

```tsx
import { type Control, useWatch } from "react-hook-form";

function ShippingSummary({ control }: { control: Control<Values> }) {
  const country = useWatch({ control, name: "country" });
  return <Text>{`Ships to ${country}`}</Text>;
}
```

`Control`, `useWatch` and the other hooks come from `react-hook-form` itself:
list it at the version alouette depends on, so one copy is installed and its
hooks read alouette's instance.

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
  ids, danger border + `aria-invalid`, required); every alouette field takes them.

`required` doubles as the empty-field message: `true` shows the marker with no
message; any other `ReactNode` is the message shown once the field is left empty.
`validate` takes a react-hook-form validator (returns an error string or
`undefined`) and sits beside `required` on the same `FormField`; its `v` is the
field's value type, so a `number` field's validator takes a number without a
cast. For rich/non-string error content, use `renderError`.

```tsx
validate={(v) => (/^[^@]+@[^@]+$/.test(v) ? undefined : "Enter a valid email.")}
```

### Custom layout with Form

When the layout isn't a plain vertical stack, use `Form` directly: `render`
receives `{ control, submit }`, lays the fields out as it needs, and a
`FormSubmitButton` takes `submit`. Fields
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

`FormSubmitButton` has `ActionButton`'s lifecycle: the spinner / success /
failed overlay and an inline error, for its own presses and for every other
submission of its `Form` (see Starting a submission). Outside a `Form` it
follows its presses only. It requires
`expectedDurationMs` (`SimpleVForm` and the `FormEditable*` components take it
as `submitExpectedDurationMs`), the order of magnitude in ms the submission
should take, which paces the spinner. `submit()` rejects
with `FormValidationError` when fields are invalid (nothing was submitted), so
`errorToMessage` can render "fix the errors above" distinctly from a real
`onSubmit` failure.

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
      onPress={submit}
    />
  }
/>
```

`mode` defaults to `"onTouched"`. By default an exception thrown from `onSubmit`
propagates (consumed by `FormSubmitButton`); pass `onSubmitError` to `Form` only
if you need to observe it elsewhere.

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
<FormSubmitButton expectedDurationMs={1_000} label="Save" onPress={submit} /> {/* errorToMessage missing */}
```

Correct:

```tsx
<FormSubmitButton
  expectedDurationMs={1_000}
  label="Save"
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

Correct: `FormSubmitButton` (or `SimpleVForm`, which adds it for you) — it derives
loading/success/failed from every submission of its `Form`.

Source: packages/alouette/src/ui/forms/FormSubmitButton.tsx

### HIGH Another gesture that runs the action itself

Wrong:

```tsx
<InputText onSubmitEditing={() => void redeem(values)} … />
```

Correct: the gesture calls `submit` (see Starting a submission).

Calling the work directly skips validation, shows nothing on the button
(no spinner, a failure rendered nowhere) and runs again on a repeated gesture.
Through `submit`, the submission is validated, guarded against a second one
and shown on the `FormSubmitButton`.

Source: packages/alouette/src/ui/forms/Form.tsx; ui/forms/FormSubmitButton.tsx

### MEDIUM Form values held in useState beside the Form

Wrong: `const [name, setName] = useState("")` next to a `Form`, fed from a
field's `onChangeText` to show or hide another field.

Correct: `useWatch({ control, name: "name" })` in a component taking
`control` (see Reading the values while editing).

A mirror lags the form (a `reset`, a remount with new `defaultValues`) and
re-renders the whole `render` on every keystroke, where `useWatch` re-renders
only its own component.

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
