---
name: alouette-inputs
description: >
  The controls that take a value from the user: InputText, TextArea,
  InputPassword, InputSearch, InputCode (a one-time code), InputNumber (a number
  with minus and plus buttons), InputTags (several free texts as tags), Select,
  FilterableSelect, InputTextAutocomplete, Switch, Checkbox, radio, segmented
  and card choices for one or several values, ColorModePicker. Load when adding
  a text field, a password or code field, a quantity stepper or number field, a
  tags, chips, keywords or recipients field, a search bar, a dropdown, a
  searchable picker, a toggle, checkboxes, radio buttons, a segmented choice, or
  a light/dark switch. Form binding is alouette-forms.
sources:
  - packages/alouette/src/ui/inputs/InputText.tsx
  - packages/alouette/src/ui/inputs/InputPassword.tsx
  - packages/alouette/src/ui/inputs/InputSearch.tsx
  - packages/alouette/src/ui/inputs/InputCode.tsx
  - packages/alouette/src/ui/inputs/InputCode.stories.tsx
  - packages/alouette/src/ui/inputs/InputNumber.tsx
  - packages/alouette/src/ui/inputs/numberValue.ts
  - packages/alouette/src/ui/inputs/InputNumber.stories.tsx
  - packages/alouette/src/ui/inputs/InputTags.tsx
  - packages/alouette/src/ui/inputs/InputTags.stories.tsx
  - packages/alouette/src/ui/inputs/inputTagsDraft.ts
  - packages/alouette/src/ui/inputs/Select.shared.tsx
  - packages/alouette/src/ui/inputs/Select.tsx
  - packages/alouette/src/ui/inputs/Select.web.tsx
  - packages/alouette/src/ui/inputs/FilterableSelect.tsx
  - packages/alouette/src/ui/inputs/useFilterableSelectKeyboard.ts
  - packages/alouette/src/ui/inputs/useFilterableSelectKeyboard.web.ts
  - packages/alouette/src/ui/inputs/ComboboxListbox.tsx
  - packages/alouette/src/ui/inputs/ListboxSections.tsx
  - packages/alouette/src/ui/inputs/selectItems.ts
  - packages/alouette/src/ui/inputs/selectionDraft.ts
  - packages/alouette/src/ui/inputs/FilterableSelect.stories.tsx
  - packages/alouette/src/ui/primitives/TruncatedText.tsx
  - packages/alouette/src/ui/primitives/TruncatedText.web.tsx
  - packages/alouette/src/ui/inputs/InputTextAutocomplete.shared.tsx
  - packages/alouette/src/ui/inputs/InputTextAutocomplete.tsx
  - packages/alouette/src/ui/inputs/InputTextAutocomplete.web.tsx
  - packages/alouette/src/ui/inputs/InputTextAutocomplete.stories.tsx
  - packages/alouette/src/ui/inputs/TextArea.tsx
  - packages/alouette/src/ui/inputs/Switch.tsx
  - packages/alouette/src/ui/inputs/Switch.web.tsx
  - packages/alouette/src/ui/inputs/RadioGroup.tsx
  - packages/alouette/src/ui/inputs/Radio.tsx
  - packages/alouette/src/ui/inputs/RadioButtonGroup.tsx
  - packages/alouette/src/ui/inputs/RadioButton.tsx
  - packages/alouette/src/ui/inputs/RadioCardGroup.tsx
  - packages/alouette/src/ui/inputs/RadioCard.tsx
  - packages/alouette/src/ui/inputs/RadioCardGroup.stories.tsx
  - packages/alouette/src/ui/inputs/CheckboxGroup.tsx
  - packages/alouette/src/ui/inputs/Checkbox.tsx
  - packages/alouette/src/ui/inputs/CheckboxCardGroup.tsx
  - packages/alouette/src/ui/inputs/CheckboxCard.tsx
  - packages/alouette/src/ui/selection/CheckboxIndicator.tsx
  - packages/alouette/src/ui/selection/MultiSelectionContext.tsx
  - packages/alouette/src/ui/selection/useRovingFocus.web.ts
  - packages/alouette/src/ui/selection/RadioIndicator.tsx
  - packages/alouette/src/ui/inputs/ColorModePicker.tsx
  - packages/alouette/src/ui/inputs/ColorModePicker.stories.tsx
---

This skill builds on alouette-theming (token model). Read it first.

# alouette — Inputs

The raw controls. Each one works on its own, controlled (`value` +
`onChangeText` / `onValueChange`) or not; inside a validated form the same
control is rendered from a `FormField`'s `render`, which hands it the field
bindings and the label/error wiring (alouette-forms/SKILL.md).

## Core Patterns

```tsx
import { InputText } from "alouette";

<InputText
  mode="email"
  value={email}
  onChangeText={setEmail}
  placeholder="you@example.com"
/>;
```

### Input modes

`mode` bundles the right keyboard, input mode and autocomplete:
`"email" | "number" | "tel" | "url" | "search" | "webSearch"`. A search field is
`InputSearch`, not `mode="search"`.

A one-time code (SMS, e-mail, authenticator) is `InputCode`, never a row of
`InputText`s. Modes, `onComplete` and the form wiring:
[references/input-code.md](references/input-code.md).

A password is `InputPassword`, not `mode="password"`: it adds the show/hide toggle,
named by `toggleLabel` (default "Show password"). Pass
`autoComplete="new-password"` on a sign-up form.

### InputSearch: a search field

```tsx
import { InputSearch } from "alouette";

<InputSearch
  aria-label="Search projects"
  placeholder="Search projects"
  value={query}
  onValueChange={setQuery}
  onSubmit={openResults}
  pending={isFetching}
/>;
```

It draws the magnifier and the clear button, and Escape clears on web. It needs
`aria-label` or `aria-labelledby`: the placeholder is not a name. Clearing calls
`onValueChange("")` and never `onSubmit`; `onSubmit` may receive `""`.
`onValueChange` runs at each keystroke: debounce the request, not the `value`.
`expectedDurationMs` paces the `pending` spinner, `clearLabel` translates "Clear".

One that suggests values under the field is `InputTextAutocomplete`.

### InputNumber: a quantity, a count, an amount

```tsx
<InputNumber aria-label="Quantity" min={1} max={20} value={quantity} onValueChange={setQuantity} />
<InputNumber aria-label="Weight in kg" min={0} step={0.1} defaultValue={0.5} />
```

- The value is `number | null`, `null` when the field is empty: hold it in a
  `number | null` state or form field, never in a string.
- `onValueChange` fires on a step, and for a typed number on blur or Enter, once
  clamped to `min` / `max`.
- `step` is what the buttons and arrow keys add; it does not restrict what is
  typed. An amount stepped by 1 but typed with cents needs
  `inputMode="decimal"` for its phone keyboard.
- Translate the buttons with `decrementLabel` / `incrementLabel`, and name what
  they change when a screen has several ("Remove an adult").
- Digits that are not a number to count (a postal code, a card number) stay an
  `InputText mode="number"`: `InputNumber` would drop their leading zeros.

In a `FormField`, wire it like `InputText` with `onValueChange={field.onChange}` in
place of `onChangeText`.

### Slots: a glyph or an icon button in the field

`startSlot` / `endSlot` take an `Icon` with its own ink (`text-muted`, or
`text-form-disabled-text` on a disabled field) or a `soft` `sm` `IconButton`, never
a prefix text.

```tsx
<InputPassword autoComplete="new-password" toggleLabel="Afficher le mot de passe" />
<InputText aria-label="City" startSlot={<Icon icon={<MapPinRegularIcon />} className="text-muted" />} />
<InputText endSlot={<IconButton variant="soft" size="sm" icon={<CopyRegularIcon />} aria-label="Copy the link" onPress={copyLink} />} />
```

A date, a period or a time is `InputDate`, `InputDateRange` or `InputTime`
(alouette-date-time/SKILL.md), never an icon button on an `InputText`.

Files and images are `FileInput` and `ImagePicker`, from the separate
`alouette-files` package (alouette-files/SKILL.md).

### InputTags: several free texts

For values the user makes up: keywords, recipients, labels. Several values among
known options are a `FilterableSelect` with `multiple`; a list of tags without an
input is a `TagGroup` (alouette-data/SKILL.md).

```tsx
<InputTags
  aria-label="Recipients"
  inputMode="email"
  placeholder="Add an address"
  values={recipients}
  onValuesChange={setRecipients}
  maxValues={10}
  validate={(value) =>
    value.includes("@") ? undefined : t("recipients.invalid", { value })
  }
  removeLabel={(value) => t("recipients.remove", { value })}
/>
```

- `variant="field"` (the default) is an `InputText` with the tags under it: a form, long
  values, pasted lists. `variant="inline"` is the tags followed by an "Add" button that
  opens a small input: short values read more than edited, like the labels of an issue.
- Enter, a comma, a pasted list and leaving the input add values, already trimmed: a
  value never holds a comma.
- `validate` returns the error of a value, `undefined` when it can be added. A refused
  value stays in the input over its error; so does a duplicate (unless
  `allowDuplicates`) or one over `maxValues`.
- `values` you pass are not checked: a rule on the whole list is the form's
  `validate`.
- Outside English, pass every text: `addLabel`, `removeLabel`, `duplicateError`, and with
  `maxValues` also `countLabel` ("3 of 3") and `maxValuesError`.
- In a `FormField`: `ref={field.ref}` `values={field.value}`
  `onValuesChange={field.onChange}` `onBlur={field.onBlur}`, plus the same label and
  error wiring as `InputText`.

### TextArea, Switch, disabled

```tsx
<TextArea value={notes} onChangeText={setNotes} placeholder="Notes" />

<Switch aria-label="Notifications" checked={on} onValueChange={setOn} />   {/* controlled */}
<Switch aria-labelledby={labelId} onValueChange={(v) => log(v)} />         {/* uncontrolled */}

<InputText disabled value={value} />
<Switch disabled checked={on} />
```

A `Switch` has no label of its own: name it with `aria-label`, or
`aria-labelledby` pointing at the visible text beside it.

### Select, autocomplete and single-select groups

| The user                                              | Use                                    |
| ----------------------------------------------------- | -------------------------------------- |
| picks one value from a list                           | `Select`                               |
| picks from a list too long to scan, or several values | `FilterableSelect`                     |
| types a query, to search or to filter a visible list  | `InputSearch`                          |
| types a text that may match a known value             | `InputTextAutocomplete`                |
| types several values of their own                     | `InputTags`                            |
| picks one of a longer or self-evident visible list    | `RadioGroup` + `Radio`                 |
| picks one of 2-4 compact choices (a view, a range)    | `RadioButtonGroup` + `RadioButton`     |
| picks one of a few options that need explaining       | `RadioCardGroup` + `RadioCard`         |
| picks several visible options                         | `CheckboxGroup` or `CheckboxCardGroup` |
| opts in, in a form                                    | a standalone `Checkbox`                |
| turns a setting on, applied at once                   | `Switch`                               |
| picks light, dark or system                           | `ColorModePicker`                      |

The two selects and the autocomplete take `options` as data; the groups compose
their children, never an options array.

Props, platform behavior, form wiring and examples: [references/choice-inputs.md](references/choice-inputs.md).

## Common Mistakes

### MEDIUM Disabling an input with editable={false}

Wrong:

```tsx
<InputText editable={false} />
```

Correct:

```tsx
<InputText disabled />
```

`editable` alone skips the disabled look and its announcement.

### MEDIUM Setting keyboardType / secureTextEntry by hand

Wrong:

```tsx
<InputText secureTextEntry autoComplete="current-password" />
<InputText keyboardType="email-address" inputMode="email" />
```

Correct:

```tsx
<InputPassword />
<InputText mode="email" />
```

### MEDIUM Wiring Switch like a web checkbox

Wrong:

```tsx
<Switch value={on} onChange={(e) => setOn(e.target.checked)} />
```

Correct:

```tsx
<Switch checked={on} onValueChange={setOn} />
```
