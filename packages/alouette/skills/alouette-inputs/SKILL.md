---
name: alouette-inputs
description: >
  The controls that take a value from the user: InputText, TextArea,
  InputPassword, InputSearch, InputCode (a one-time code), InputNumber (a number
  with minus and plus buttons), Select, FilterableSelect, InputTextAutocomplete,
  SearchList (a search above the list it filters, always in view),
  Switch, CheckboxButton (a button with a box to check),
  Checkbox, radio, segmented and card choices for one or several values,
  ColorModePicker, ColorSwatchPicker. Load when adding a text field, a password
  or code field, a quantity stepper or number field, a search bar, a project or
  item switcher driven by the arrow keys, a dropdown, a searchable picker, a
  toggle, checkboxes, radio buttons, a segmented choice, a light/dark switch, or
  a color picker. Form binding is alouette-forms.
sources:
  - packages/alouette/src/ui/inputs/InputText.tsx
  - packages/alouette/src/ui/inputs/InputPassword.tsx
  - packages/alouette/src/ui/inputs/InputSearch.tsx
  - packages/alouette/src/ui/inputs/SearchList.tsx
  - packages/alouette/src/ui/inputs/SearchList.stories.tsx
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
  - packages/alouette/src/ui/inputs/RadioGroup.tsx
  - packages/alouette/src/ui/inputs/Radio.tsx
  - packages/alouette/src/ui/inputs/RadioButtonGroup.tsx
  - packages/alouette/src/ui/inputs/RadioButton.tsx
  - packages/alouette/src/ui/inputs/RadioCardGroup.tsx
  - packages/alouette/src/ui/inputs/RadioCard.tsx
  - packages/alouette/src/ui/inputs/RadioCardGroup.stories.tsx
  - packages/alouette/src/ui/inputs/CheckboxGroup.tsx
  - packages/alouette/src/ui/inputs/Checkbox.tsx
  - packages/alouette/src/ui/inputs/CheckboxButton.tsx
  - packages/alouette/src/ui/inputs/CheckboxCardGroup.tsx
  - packages/alouette/src/ui/inputs/CheckboxCard.tsx
  - packages/alouette/src/ui/selection/CheckboxIndicator.tsx
  - packages/alouette/src/ui/selection/MultiSelectionContext.tsx
  - packages/alouette/src/ui/selection/useRovingFocus.web.ts
  - packages/alouette/src/ui/selection/RadioIndicator.tsx
  - packages/alouette/src/ui/inputs/ColorModePicker.tsx
  - packages/alouette/src/ui/inputs/ColorModePicker.stories.tsx
  - packages/alouette/src/ui/inputs/ColorSwatchPicker.tsx
  - packages/alouette/src/ui/inputs/ColorSwatch.tsx
  - packages/alouette/src/ui/inputs/ColorSwatchItem.tsx
  - packages/alouette/src/ui/inputs/CustomColorSwatch.tsx
  - packages/alouette/src/ui/inputs/CustomColorSwatch.web.tsx
  - packages/alouette/src/ui/inputs/ColorSwatchPicker.stories.tsx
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

One that suggests values under the field is `InputTextAutocomplete`; one above a
list to choose from with the arrow keys is `SearchList`.

### InputNumber: a quantity, a count, an amount

```tsx
<InputNumber aria-label="Quantity" min={1} max={20} value={quantity} onValueChange={setQuantity} />
<InputNumber aria-label="Weight in kg" locale={locale} min={0} step={0.1} defaultValue={0.5} />
```

- The value is `number | null`, `null` when the field is empty: hold it in a
  `number | null` state or form field, never in a string.
- `onValueChange` fires on a step, and for a typed number on blur or Enter, once
  clamped to `min` / `max`.
- `step` is what the buttons and arrow keys add; it does not restrict what is
  typed. An amount stepped by 1 but typed with cents needs
  `inputMode="decimal"` for its phone keyboard.
- Pass the app's `locale` wherever the value can have decimals: `fr-FR` shows
  `2,5`, and without it the field shows `2.5`. Both separators are read when
  typed, and the value stays a number.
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

### TextArea, Switch, CheckboxButton, disabled

```tsx
<TextArea value={notes} onChangeText={setNotes} placeholder="Notes" />

<Switch aria-label="Notifications" checked={on} onValueChange={setOn} />   {/* controlled */}
<Switch aria-labelledby={labelId} onValueChange={(v) => log(v)} />         {/* uncontrolled */}

<InputText disabled value={value} />
<Switch disabled checked={on} />
```

A `Switch` has no label of its own: name it with `aria-label`, or
`aria-labelledby` pointing at the visible text beside it.

`CheckboxButton` is the same boolean as a button holding its own label and a box:

```tsx
<CheckboxButton label="Show archived" checked={shown} onValueChange={setShown} />
<CheckboxButton size="sm" label="Autosave" defaultChecked />
```

Its `label` says what is on when checked, and never changes with the state. Pass
`variant="outlined"` on a white panel (a `Modal`, the `AppHeader`) and on an
accented surface, where the `tonal` ground is the one behind it.

### On or off: which component

Ask when it takes effect, then what stands around it:

| The user turns on or off                                                                           | Use                                                                   |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| a setting applied at once, in a list of settings: label and help on one side, control on the other | `Switch`                                                              |
| a setting applied at once, among buttons: a toolbar, a filter bar, a header ("Show archived")      | `CheckboxButton`                                                      |
| a mark on one item, told by its own glyph: a star, a heart, a pin, an emoji with its count         | `ToggleButton` (alouette-actions)                                     |
| an answer sent with a form: accepting terms, "Remember me"                                         | `Checkbox`                                                            |
| several options of one question                                                                    | `CheckboxGroup`, or `CheckboxCardGroup` when each needs a description |
| a value between two that both have a name: list or grid, monthly or yearly                         | `RadioButtonGroup`: nothing is "off"                                  |
| a filter whose value is picked in a list                                                           | `FilterMenuChip` (alouette-menus)                                     |

A press that does something once ("Archive") is a `Button`, never one of these.

### Select, autocomplete and single-select groups

| The user                                              | Use                                    |
| ----------------------------------------------------- | -------------------------------------- |
| picks one value from a list                           | `Select`                               |
| picks from a list too long to scan, or several values | `FilterableSelect`                     |
| types a query, to search or to filter a visible list  | `InputSearch`                          |
| opens one of a visible list, found by typing          | `SearchList`                           |
| types a text that may match a known value             | `InputTextAutocomplete`                |
| picks one of a longer or self-evident visible list    | `RadioGroup` + `Radio`                 |
| picks one of 2-4 compact choices (a view, a range)    | `RadioButtonGroup` + `RadioButton`     |
| picks one of a few options that need explaining       | `RadioCardGroup` + `RadioCard`         |
| picks several visible options                         | `CheckboxGroup` or `CheckboxCardGroup` |
| turns one thing on or off                             | see "On or off" above                  |
| picks light, dark or system                           | `ColorModePicker`                      |
| picks a color among a fixed set                       | `ColorSwatchPicker` + `ColorSwatch`    |
| picks a color of the set, or any other one            | the same, ended by `CustomColorSwatch` |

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
