# Choice inputs — select, autocomplete and single-select groups

## Select

One value picked from a list, without typing. Options are data here (`options`,
an array of `{ label, value, disabled? }`) rather than composed children — that
is what separates it from the radio families below, whose children are JSX.

```tsx
import { Select } from "alouette";

<Select
  aria-label="Fruit"
  placeholder="Pick a fruit"
  options={[
    { label: "Apple", value: "apple" },
    { label: "Durian (sold out)", value: "durian", disabled: true },
  ]}
  defaultValue="apple"
  onValueChange={setFruit}
/>;
```

The value is controllable (`value` / `defaultValue` / `onValueChange`), and it
also takes `accent`, `disabled` and `placeholder` (shown until something is
selected). It renders no label element, so `aria-label` or `aria-labelledby` is
required — that is the accessible name of the `combobox` it exposes on both
platforms.

The trigger is the `InputText` outlined material at the 44px touch height and
needs no styling. `variant="tonal"` makes it a pill lifted off its ground — the
material of a `tonal` button, ringed on keyboard focus only — for a select that
is app chrome rather than a form field (the team or site an `AppSidebar`
applies to). `icon` adds a leading glyph to either.

A label too long for its line is cut at its end by default, on the trigger and
in the list. `labelTruncation` (typed `TextTruncation`) moves the cut: `middle` keeps both ends (an
`owner/repository` whose repository name matters), `start` keeps the end, and
`none` wraps the label over as many lines as it needs, the trigger and the row
growing with it. On web, where react-native-web only cuts at the end, `start`
lays the line out right to left and `middle` splits the label in two halves.

**Groups** title sections of the list, like an `<optgroup>`: an entry of
`options` may be a `SelectOptionGroup` — `{ label, options, icon?, accent? }`
— whose header is a `role="group"` name, never an option, so the keyboard and
type-ahead skip it. `icon` and `accent` are optional and style the header only
(its label and glyph take the accent's ink, muted without one); the options
keep the listbox's look. A header sits further from the rows above
it than from its own options. An ungrouped option before, between or after
groups stays in place, under no header; a run of them after a group stands
further apart, so it does not read as the end of that group. Order the groups yourself: they render as
given.

```tsx
<Select
  aria-label="Project"
  options={[
    { label: "No project", value: "none" },
    {
      label: "In Progress",
      icon: <CircleHalfRegularIcon />,
      accent: "info",
      options: [{ label: "Search v2", value: "search" }],
    },
    { label: "Backlog", options: [{ label: "SSO", value: "sso" }] },
  ]}
/>
```

Both platforms open the same `surface-popover` listbox of `ListboxOption` rows.
Web anchors it under the trigger and drives it with downshift's `useSelect`
(the ARIA select-only combobox: arrows, Home/End, type-ahead, Enter/Space,
Escape); native presents it as an overlay over an `InteractiveBox` trigger.
The web menu is at least as wide as the trigger and widens to its longest
option, so a trigger sized to a short value never cuts the other labels: don't
give it a fixed width for the menu's sake.

Inside a `FormField`, bind it as `value={field.value}`
`onValueChange={field.onChange}` `aria-labelledby={labelId}`. It takes no `ref`
and no `onBlur`, so those two `field` bindings have nowhere to go — pressing the
label does not focus it.

## FilterableSelect

`Select`'s trigger, opening on a filter input above the list: for a list too
long to scan (dozens of repositories), the filter narrows it, the current value
is checked and the cursor starts on it. It takes all of `Select`'s props
(`variant`, `icon`, `invalid`, `labelTruncation`, …) plus `filterOption(option, filter)` (default:
case-insensitive substring of `label`), `filterPlaceholder` (default
`"Filter"`) and `emptyLabel` (default `"No result"`). Groups filter by their
options: a group keeps its header while one of its options matches and goes
with its last match.

`filterAction` — `{ icon, activeIcon?, label, onPress(filter) }` — puts a soft
icon button beside the filter, named `label` and showing it in a tooltip on
web: typically creating the option the filter did not find. Pressing it closes
the panel, then calls `onPress` with what the filter held; selecting what it
created is the caller's (`setValue` in the same handler).

```tsx
<FilterableSelect
  aria-label="Project"
  options={projectsByStatus}
  filterAction={{
    icon: <PlusRegularIcon />,
    activeIcon: <PlusDuotoneIcon />,
    label: "New project",
    onPress: (name) => openNewProjectModal(name),
  }}
  value={project}
  onValueChange={setProject}
/>
```

```tsx
import { FilterableSelect } from "alouette";

<FilterableSelect
  aria-label="Repository"
  variant="tonal"
  icon={<BookBookmarkRegularIcon />}
  placeholder="Repository"
  filterPlaceholder="Filter repositories"
  options={repositories}
  value={repository}
  onValueChange={setRepository}
/>;
```

The panel is a `role="dialog"` named like the trigger, a fixed 320px wide on
web, holding the filter (a combobox) and the listbox. On web the filter owns the
keyboard: the arrows, Home/End and Enter (which picks the first match while
typing), Escape and Tab dismiss, and the trigger takes the focus back. With a
`filterAction`, Tab moves on to it first, and Tab past it dismisses. The
trigger opens on press, Enter, Space or the arrows. Native presents the same
content in the overlay, the keyboard up on the filter.

**Several values**: `multiple` swaps `value` / `onValueChange` for `values` /
`defaultValues` / `onValuesChange`, as on `CheckboxGroup`. Each row ends with a
checkbox and the panel stays open while they are pressed. `applyOn` says when
`onValuesChange` is called:

- `"change"` (default): at each press, for a selection applied as it is made
  (the filters of a list). Escape only closes the panel.
- `"close"`: once, when the panel closes, and only if the selection changed, for
  one written in a single request (a pull request's reviewers). Escape, or
  Android's back gesture, discards it; a press beside the panel or on the
  trigger, or Tab, applies it. Don't keep that draft in the app. The panel is
  gone by the time the write fails: show its error where the selection is
  displayed.

**Rows**: `renderOption(option)` draws an option in place of its label, as
children of a horizontal row (an avatar, a name, a muted detail). Options may
carry any field besides `label` and `value`; `renderOption` and `filterOption`
receive them typed. The `label` stays the accessible name and what the trigger
shows. The row, its cursor and its checkbox stay the listbox's.

**Trigger**: `render(params)` opens the panel from any pressable instead of the
field, as `Menu` does, for a selection displayed elsewhere (the edit button of a
section). Spread the params onto it and give it its own accessible name;
`align="end"` suits a small one at the end of a row.

```tsx
<FilterableSelect
  multiple
  applyOn="close"
  align="end"
  aria-label="Reviewers"
  options={[
    { label: "Suggested", options: suggested },
    { label: "Teams", options: teams },
  ]}
  filterOption={({ label, name }, filter) =>
    `${label} ${name}`.toLowerCase().includes(filter.toLowerCase())
  }
  renderOption={({ label, name, avatarUrl }) => (
    <>
      <Avatar size="sm" name={label} image={<AvatarImage src={avatarUrl} />} />
      <Text>{label}</Text>
      <Text numberOfLines={1} className="shrink text-sm text-muted">
        {name}
      </Text>
    </>
  )}
  values={reviewers}
  onValuesChange={saveReviewers}
  render={(trigger) => (
    <IconButton
      {...trigger}
      size="sm"
      icon={<PencilSimpleRegularIcon />}
      aria-label="Edit the reviewers"
    />
  )}
/>
```

**Two levels** (an owner, then one of its repositories) are two
`FilterableSelect`s side by side: the second is `disabled` until the first has a
value, takes the options of that value, and is reset when it changes.

```tsx
<FilterableSelect aria-label="Owner" options={owners} value={owner}
  onValueChange={(next) => { setOwner(next); setRepository(""); }} />
<FilterableSelect aria-label="Repository" disabled={!owner}
  options={owner ? repositoriesOf(owner) : []}
  value={repository} onValueChange={setRepository} />
```

`InputTextAutocomplete` below differs in what the text is: there the typed text
is the field's own value, here it only narrows the panel and is gone once it
closes.

## InputTextAutocomplete

A text field backed by a filtered listbox — use it when the user types to narrow
a known list. `Select` above stays the right choice when the value is picked from
the list without typing.

```tsx
import { InputTextAutocomplete } from "alouette";

<InputTextAutocomplete
  aria-label="Fruit"
  placeholder="Search a fruit..."
  options={[
    { label: "Apple", value: "apple" },
    { label: "Banana", value: "banana" },
    { label: "Durian (sold out)", value: "durian", disabled: true },
  ]}
  onValueChange={setFruit}
/>;
```

Two values, each independently controllable: the **selection**
(`value` / `defaultValue` / `onValueChange`, called with `""` when cleared) and
the **text** (`inputValue` / `defaultInputValue` / `onInputValueChange`).
`defaultInputValue` falls back to the label of the initially selected option, so
a caller that only controls the selection still starts on the right text.

Options are filtered by a case-insensitive substring match on `label`; pass
`filterOption(option, inputValue)` for anything else. `emptyLabel` (default
`"No result"`) is announced in place of the list when nothing matches. It also
takes `icon` (a leading glyph, sized and colored by the component), `accent`,
`disabled`, `mode` (the `InputText` modes) and `aria-label` / `aria-labelledby` —
it renders no label element of its own, so one of the two is what names both the
field and the listbox.

**A search bar** adds `onSubmit` and `ref`. Nothing is highlighted while typing,
so Enter does not pick the first match: `onSubmit(inputValue)` is called instead,
with the list closed and the selection unchanged, whether or not options have
loaded. Enter on an option the arrow keys or the pointer highlighted still picks
it, through `onValueChange`. On native the keyboard's submit key always calls
`onSubmit`. The `ref` is an `InputTextAutocompleteHandle`, whose `focus()` serves
a shortcut such as Cmd+K; on native it opens the sheet.

```tsx
import {
  InputTextAutocomplete,
  type InputTextAutocompleteHandle,
} from "alouette";
import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";

const searchRef = useRef<InputTextAutocompleteHandle>(null);

<InputTextAutocomplete
  ref={searchRef}
  aria-label="Search a city"
  mode="search"
  icon={<MagnifyingGlassRegularIcon />}
  options={cities}
  inputValue={query}
  onInputValueChange={setQuery}
  onValueChange={openCity}
  onSubmit={openBestMatch}
/>;
```

The presentation is per platform and needs no handling: web anchors the menu
under the field with full keyboard navigation, while native opens a sheet holding
the editable input (a `Modal` resigns the keyboard behind it, so the field left in
the layout is a read-only trigger).

Inside a `FormField`, bind it as `ref={field.ref}` `value={field.value}`
`onValueChange={field.onChange}` `onBlur={field.onBlur}`, plus `FormItem`'s
`aria-labelledby` / `aria-describedby` / `aria-required` / `invalid`. `onBlur`
is called when the field is left (the sheet closing on native), so the form's
default validation on touch runs before a submit.

## Single-select groups

Three families share one API: the group owns the value (`value`, `defaultValue`,
`onValueChange`, plus `accent` and `disabled`), children are composed rather than
passed as an options array, and a child's own `disabled` affects only that
option. Label the group via `aria-labelledby`.

On web each group is one Tab stop — its checked option, else its first enabled
one — and the arrow keys move between the enabled options, wrapping, checking
the one they land on as a press would (an option's own `onPress` runs). Native
leaves it to the screen reader.

- `RadioGroup` + `Radio` — circle-dot list, for longer or self-evident options.
  The group is as wide as its widest option and every row stretches to it, so
  each option has the same target and hover ground whatever its label; pass
  `className="self-stretch"` to fill a column container (a list in a dialog),
  `flex-1` to share a row's width.
- `RadioButtonGroup` + `RadioButton` — segmented pill bar: a lowered 44px track,
  each pressable filling the tap target around a shorter visible chip. It is a
  form input; for the same material used to move between destinations or switch
  views use `NavBar` / `Tabs` (alouette-navigation/SKILL.md). `compact` tightens
  each chip's horizontal padding so more options fit on one row — the 44px tap
  target is unchanged. `variant="icon"` makes it a pill of square icon-only
  chips: the option renders its `icon` alone and its `label` stays the accessible
  name. A `RadioButton` also takes `activeIcon` (the duotone twin, swapped in
  while hovered/focused/pressed and for as long as it is checked) with
  `activeAccent` to tint it, an `indicator` badge over the chip's top-right (icon
  groups only, and it adds to `icon` rather than replacing it — a badge has no
  accessible name, so spell the state out in `label`), and its own `onPress`,
  which replaces the group's `onValueChange` and therefore requires a controlled
  group.
- `RadioCardGroup` + `RadioCard` — cards with `icon`, `label`, `description` and
  a radio indicator, for options that need explaining. `label` names the card and
  `description` is its accessible description. Group `variant` is the
  card material, `PressableBox`'s `"tonal"` (default) or `"outlined"`: every
  card shares it, the selected card takes the accent and
  the others `accent="neutral"` — with `tonal`, white cards around a pale
  accented one carrying the accent in its ink. Group `layout` is `"list"` (default, one per row) or
  `"stack"` (cards wrap and share a row from a 240px basis); both the group and
  each card take a `className` for layout (widths, wrapping), not for restyling
  the card material.

```tsx
<RadioGroup defaultValue="week" onValueChange={setRange} aria-labelledby={labelId}>
  <Radio value="day" label="Day" />
  <Radio value="month" label="Month" disabled />
</RadioGroup>

<RadioButtonGroup compact defaultValue="week" accent="brand">
  <RadioButton value="day" label="Day" />
  <RadioButton value="week" label="Week" />
</RadioButtonGroup>

<RadioCardGroup layout="stack" defaultValue="public" onValueChange={setVisibility}>
  <RadioCard value="public" icon={<GlobeRegularIcon />} label="Public"
    description="Anyone with the link" />
  <RadioCard value="private" icon={<LockRegularIcon />} label="Private" />
</RadioCardGroup>

<RadioButtonGroup variant="icon" aria-label="View" defaultValue="list">
  <RadioButton value="list" label="List" icon={<ListRegularIcon />}
    activeIcon={<ListDuotoneIcon />} />
  <RadioButton value="grid" label="Grid" icon={<SquaresFourRegularIcon />} />
</RadioButtonGroup>
```

## Multi-select groups

Two of those families with checkboxes: the group owns `values` (`string[]`),
`defaultValues` and `onValuesChange(values)`, and each child toggles its `value`
in or out. Roles are `group` + `checkbox`/`aria-checked`; label the group with
`aria-label` or `aria-labelledby`.

- `CheckboxGroup` + `Checkbox` — square-check list, sized like `RadioGroup`
  (as wide as its widest row, `className="self-stretch"` to fill).
- `CheckboxCardGroup` + `CheckboxCard` — the cards, same `layout` and `variant`
  as `RadioCardGroup`: every checked card takes the accent, and `description`
  is the card's accessible description.

A `Checkbox` rendered outside a `CheckboxGroup` is a standalone boolean:
`checked`, `defaultChecked`, `onValueChange(checked)` and its own `accent`; its
row keeps the width of its label. Inside
a group it requires `value` and ignores those. `CheckboxCard` throws outside a
group.

```tsx
<CheckboxGroup defaultValues={["email"]} onValuesChange={setChannels} aria-labelledby={labelId}>
  <Checkbox value="email" label="Email" />
  <Checkbox value="sms" label="SMS" />
</CheckboxGroup>

<Checkbox label="I accept the terms" checked={accepted} onValueChange={setAccepted} />
```

### Composing a row: `CheckboxIndicator` / `RadioIndicator`

Avoid them: a choice is a `Checkbox`, `CheckboxCard`, `Radio` or `RadioCard`
(in their groups), which hold the role, the checked and disabled states, the
accessible name, the target, the focus ring and the group's value in one place.
A label that is only longer, or needs a second line, is a `CheckboxCard` /
`RadioCard` `description`, not a composed row.

Compose only when those cannot render the content: their `label` is a plain
string and the whole row is the pressable, so content that is formatted or
holds a link (a task list, where only the box toggles and the link must not)
cannot go in it. Then draw the box with `CheckboxIndicator` inside your own
pressable and lay the content out beside it; `RadioIndicator` is the radio ring,
for the same case.

The indicator only draws (`selected`, `disabled`, `withPressEffect` to take the
press on the box alone). Everything the components above handle becomes yours on
the pressable: `group` in its `className` (the indicator's hover/focus/press
colors are `group-*`), the role and `aria-checked`, the accessible name, the
44px target, the focus ring, and `disabled` + `aria-disabled` alongside the
indicator's `disabled`. Nothing ties it to a `CheckboxGroup` or `RadioGroup`:
the value lives in your own state.

```tsx
import {
  CheckboxIndicator,
  ExternalLinkText,
  InteractiveBox,
  Text,
  View,
} from "alouette";

<View className="flex-row items-center gap-xs">
  <InteractiveBox
    withFocusVisibleOutline
    withPressEffect={false}
    role="checkbox"
    aria-checked={done}
    aria-label="Read the migration guide"
    className="group min-h-control-md min-w-control-md items-center justify-center rounded-xs hover:bg-interactive-soft-hover active:bg-interactive-soft-active"
    onPress={() => setDone(!done)}
  >
    <CheckboxIndicator withPressEffect selected={done} />
  </InteractiveBox>
  <Text className="shrink">
    Read the <ExternalLinkText href={url} text="migration guide" />
  </Text>
</View>;
```

## ColorModePicker

The ready-made light/dark control built on that icon pill, over a stored
`ColorModePreference` (`"light" | "dark" | "system"`). It reports the choice
only — the app applies it, passing the preference as is to a `ScopedTheme`
(alouette-theming/SKILL.md), which resolves `system` in CSS on web.

```tsx
import { ColorModePicker, ScopedTheme } from "alouette";

const [preference, setPreference] = useState<ColorModePreference>("system");

<ScopedTheme theme={preference}>
  <ColorModePicker value={preference} onValueChange={setPreference} />
</ScopedTheme>;
```

`variant="system-lock"` (the default) is two chips: `system` folds into the chip
it resolves to, which keeps its sun or moon and adds the system badge, and
pressing that chip toggles the lock — while coming back to it from the other chip
follows the system rather than locking the same mode by hand. Because a badge has
no accessible name, the state is announced through the name instead
(`"Light (system)"`, from the overridable `followingSystemLabel`).
`variant="with-system"` is three chips, `system` getting its own. Every label is
overridable (`lightLabel`, `darkLabel`, `systemLabel`, `aria-label`) for i18n.

`label` is each option's accessible name — required even when a description
carries the detail.

## In a form

Render any group from a `FormField` `render` prop and wire `FormItem`'s state to
the group, not to its options: `value={field.value}` +
`onValueChange={field.onChange}` (`values` / `onValuesChange` for checkboxes) +
`aria-labelledby={labelId}` + `aria-describedby={describedBy}` +
`invalid={invalid}`, plus `aria-required={required}` on the three radio groups
(ARIA allows it on a `radiogroup`, not on the `group` of checkboxes). No `ref`:
they are not focusable text. `invalid` puts the options under the danger accent
and the group in `aria-invalid`. Since `field.value` is typed from `name`, a
`"day" | "week"` union field arrives as that union, not as a widened `string`.

A standalone `Checkbox` (accepting terms) and a `Switch` take the same
`invalid`, `aria-describedby` and `aria-required` themselves. The checkbox keeps
its own `label` as its name, so it skips `labelId`; the switch has no label of
its own and takes `aria-labelledby={labelId}` (or an `aria-label` outside a
form). An option's own `aria-describedby` (`Radio`, `RadioCard`,
`CheckboxCard`) describes that option only.

```tsx
<FormField
  required="Accept the terms to continue."
  control={control}
  name="terms"
  label="Terms"
  render={({ field, describedBy, invalid, required }) => (
    <Checkbox
      label="I accept the terms"
      checked={field.value}
      onValueChange={field.onChange}
      aria-describedby={describedBy}
      aria-required={required}
      invalid={invalid}
    />
  )}
/>
```
