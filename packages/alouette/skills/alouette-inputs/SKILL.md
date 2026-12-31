---
name: alouette-inputs
description: >
  The controls that take a value from the user: InputText, TextArea,
  InputPassword, InputSearch, InputCode (a one-time code), InputNumber (a number
  with minus and plus buttons), Select, FilterableSelect, InputTextAutocomplete,
  Switch, Slider (a number on a track), Checkbox, radio, segmented and card
  choices for one or several values, ColorModePicker. Load when adding a text
  field, a password or code field, a quantity stepper or number field, a search
  bar, a dropdown, a searchable picker, a toggle, a volume or opacity slider,
  checkboxes, radio buttons, a segmented choice, or a light/dark switch. Form
  binding is alouette-forms.
sources:
  - packages/alouette/src/ui/inputs/InputText.tsx
  - packages/alouette/src/ui/inputs/InputPassword.tsx
  - packages/alouette/src/ui/inputs/InputSearch.tsx
  - packages/alouette/src/ui/inputs/InputCode.tsx
  - packages/alouette/src/ui/inputs/InputCode.stories.tsx
  - packages/alouette/src/ui/inputs/InputNumber.tsx
  - packages/alouette/src/ui/inputs/numberValue.ts
  - packages/alouette/src/ui/inputs/InputNumber.stories.tsx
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
  - packages/alouette/src/ui/inputs/Slider.tsx
  - packages/alouette/src/ui/inputs/Slider.stories.tsx
  - packages/alouette/src/ui/inputs/sliderValue.ts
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

### Slider

For a number whose place in a range matters more than its exact value (a volume,
an opacity, a quota). A number the user already knows (an age, a port) is an
`InputText mode="number"`, and a choice among a few named values a
`RadioButtonGroup`.

```tsx
<View className="flex-row items-center gap-m">
  <Slider
    aria-labelledby={labelId}
    min={50}
    max={500}
    step={50}
    formatValue={(value) => `${value} GB`}
    value={size}
    onValueChange={setSize}
    onValueCommit={saveSize}
  />
  <Text className="min-w-[64px] text-right">{`${size} GB`}</Text>
</View>
```

- It shows no number: render the value beside it, in a `Text` of a fixed minimum
  width, so the track does not resize as the digits change.
- `onValueChange` runs at each value the thumb goes through; send a request from
  `onValueCommit`, called once when the drag or the key press ends.
- `formatValue` is what a screen reader says, for a value with a unit.
- It fills its row; bound it with `className="max-w-[320px]"`.
- In a `FormField`: `ref={field.ref}` `value={field.value}`
  `onValueChange={field.onChange}`, plus `FormItem`'s `aria-labelledby` /
  `aria-describedby` / `invalid`. It always has a value, so it takes no
  `aria-required`.

### Select, autocomplete and single-select groups

| The user                                              | Use                                    |
| ----------------------------------------------------- | -------------------------------------- |
| picks one value from a list                           | `Select`                               |
| picks from a list too long to scan, or several values | `FilterableSelect`                     |
| types a query, to search or to filter a visible list  | `InputSearch`                          |
| types a text that may match a known value             | `InputTextAutocomplete`                |
| picks one of a longer or self-evident visible list    | `RadioGroup` + `Radio`                 |
| picks one of 2-4 compact choices (a view, a range)    | `RadioButtonGroup` + `RadioButton`     |
| picks one of a few options that need explaining       | `RadioCardGroup` + `RadioCard`         |
| picks several visible options                         | `CheckboxGroup` or `CheckboxCardGroup` |
| opts in, in a form                                    | a standalone `Checkbox`                |
| turns a setting on, applied at once                   | `Switch`                               |
| sets a number by its place in a range                 | `Slider`                               |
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
