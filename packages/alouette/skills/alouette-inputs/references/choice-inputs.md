# Choice inputs — select, autocomplete and single-select groups

## Select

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

It renders no label element, so `aria-label` or `aria-labelledby` is required.
`variant="tonal"` is for a select that is app chrome rather than a form field (the
team or site an `AppSidebar` applies to); `icon` adds a leading glyph.

A label too long for its line is cut at its end. `labelTruncation` changes that:
`middle` keeps both ends (an `owner/repository`), `start` keeps the end, `none`
wraps.

**Groups** title sections of the list: an entry of `options` may be
`{ label, options, icon?, accent? }`, where `accent` styles the header only. They
render in the order given, ungrouped options included.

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

The web menu widens to its longest option: don't give the trigger a fixed width for
the menu's sake.

Inside a `FormField`, bind it as `value={field.value}`
`onValueChange={field.onChange}` `aria-labelledby={labelId}`. It takes no `ref`
and no `onBlur`.

## FilterableSelect

`Select` with a filter input above the list. It takes all of `Select`'s props plus
`filterOption(option, filter)` (default: case-insensitive substring of `label`),
`filterPlaceholder` and `emptyLabel` (both to translate).

`filterAction` puts an icon button beside the filter, typically creating the option
the filter did not find. It closes the panel and calls `onPress` with what the
filter held; selecting what it created is the caller's.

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

**Several values**: `multiple` swaps `value` / `onValueChange` for `values` /
`defaultValues` / `onValuesChange`. `applyOn` says when `onValuesChange` is called:

- `"change"` (default): at each press, for a selection applied as it is made (the
  filters of a list).
- `"close"`: once, when the panel closes, and only if the selection changed, for
  one written in a single request (a pull request's reviewers). Escape discards it.
  Don't keep that draft in the app. The panel is gone by the time the write fails:
  show its error where the selection is displayed.

**Rows**: `renderOption(option)` draws the content of a row (an avatar, a name, a
muted detail). Options may carry any field besides `label` and `value`, typed in
`renderOption` and `filterOption`. The `label` stays the accessible name and what
the trigger shows.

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

## SearchList

An `InputSearch` above the options it filters, always in view: a project to open, a
session to switch to. Choosing acts through `onSelect`, it holds no value: a form
value is a `FilterableSelect`.

```tsx
import { SearchList } from "alouette";

<SearchList
  aria-label="Search a project"
  placeholder="Search a project"
  options={projects.map(({ path, name }) => ({ value: path, label: name }))}
  onSelect={({ value }) => open(value)}
  selectingValue={openingPath}
  emptyLabel="No project"
/>;
```

- On web the field keeps the focus: Up and Down move the highlight, Enter chooses
  it, Escape clears the query and only then reaches a dialog around. Never add
  `onKeyPress` handling or a highlighted index of your own.
- `query` / `onQueryChange` control the text. For a server search, pass
  `filterOption={() => true}` and `pending`, keeping the previous options until the
  next are there. `pending` is what tells them apart: without it, the highlight
  stays on an option of the previous results and Enter opens it. Set it as soon as
  the query changes, a debounce included.
- `pendingMore` is for options already of this query, more of them being on their
  way: what the app has loaded, filtered at once, before what its server finds. The
  spinner is the same, and Enter chooses without waiting.
- `renderOption` draws a row, its `label` staying the accessible name.
- `renderTrailing` draws the end of a row: a date, a count. Keep it out of
  `renderOption`, so that the spinner takes its place.
- `selectingValue` puts a spinner on the option being acted on, dims the others and
  ignores them. Never pass them as `disabled` meanwhile.
- `emptyContent` replaces `emptyLabel` with skeletons, an `EmptyState` or an error.
- `children` go between the field and the list: filters, the current directory.
- `onSubmit` gets the query on Enter when no option is left: a path typed in full.
- It shrinks to its parent and scrolls inside. In a dialog, set a height on
  `listClassName` so that it does not resize while typing.

## InputTextAutocomplete

A text field backed by a filtered listbox, whose text is the field's own value.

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
It takes `filterOption`, `emptyLabel`, `icon` and `mode` too, and needs
`aria-label` or `aria-labelledby`.

**A search bar with suggestions** (without, it is `InputSearch`) adds `onSubmit`
and `ref`. Enter calls `onSubmit(inputValue)` unless an option was highlighted,
which it picks through `onValueChange`. The `ref`'s `focus()` serves a shortcut
such as Cmd+K.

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

Inside a `FormField`, bind it as `ref={field.ref}` `value={field.value}`
`onValueChange={field.onChange}` `onBlur={field.onBlur}`, plus `FormItem`'s
`aria-labelledby` / `aria-describedby` / `aria-required` / `invalid`.

## Single-select groups

Three families share one API: the group owns the value (`value`, `defaultValue`,
`onValueChange`, plus `accent` and `disabled`), children are composed rather than
passed as an options array, and a child's own `disabled` affects only that
option. Label the group via `aria-labelledby`.

- `RadioGroup` + `Radio`: `className="self-stretch"` fills a column container,
  `flex-1` shares a row's width.
- `RadioButtonGroup` + `RadioButton`: a form input; to move between destinations or
  switch views use `NavBar` / `Tabs` (alouette-navigation/SKILL.md). `compact` fits
  more options on one row. `variant="icon"` shows the `icon` alone, `label` staying
  the accessible name; its `indicator` badge has no accessible name, so spell the
  state out in `label`. An option's own `onPress` replaces the group's
  `onValueChange` and requires a controlled group.
- `RadioCardGroup` + `RadioCard`: cards with `icon`, `label`, `description`.
  `layout` is `"list"` (default) or `"stack"` (cards share a row and wrap).
  `className` is for layout only.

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

The group owns `values` (`string[]`), `defaultValues` and `onValuesChange(values)`;
label it with `aria-label` or `aria-labelledby`.

- `CheckboxGroup` + `Checkbox`: the list, laid out like `RadioGroup`.
- `CheckboxCardGroup` + `CheckboxCard`: the cards, same `layout` and `variant` as
  `RadioCardGroup`.

A `Checkbox` rendered outside a `CheckboxGroup` is a standalone boolean: `checked`,
`defaultChecked`, `onValueChange(checked)`. Inside a group it requires `value`.

```tsx
<CheckboxGroup defaultValues={["email"]} onValuesChange={setChannels} aria-labelledby={labelId}>
  <Checkbox value="email" label="Email" />
  <Checkbox value="sms" label="SMS" />
</CheckboxGroup>

<Checkbox label="I accept the terms" checked={accepted} onValueChange={setAccepted} />
```

### Composing a row: `CheckboxIndicator` / `RadioIndicator`

Avoid them: a choice is a `Checkbox`, `CheckboxCard`, `Radio` or `RadioCard`. A label
that needs a second line is a card's `description`, not a composed row.

Compose only when those cannot render the content: their `label` is a plain
string and the whole row is the pressable, so content that is formatted or
holds a link (a task list, where only the box toggles and the link must not)
cannot go in it. Then draw the box with `CheckboxIndicator` inside your own
pressable and lay the content out beside it; `RadioIndicator` is the radio ring,
for the same case.

The indicator only draws. The pressable must bring `group` in its `className`, the
role and `aria-checked`, the accessible name, the target size, the focus ring, and
`disabled` alongside the indicator's. On a `PressableBox`, pass
`disabledInk="sharp"`: its ground hides the default disabled box in dark mode. The
value lives in your own state.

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

The light/dark control over a stored `ColorModePreference`
(`"light" | "dark" | "system"`). It reports the choice only: the app passes it as
is to a `ScopedTheme` (alouette-theming/SKILL.md).

```tsx
import { ColorModePicker, ScopedTheme } from "alouette";

const [preference, setPreference] = useState<ColorModePreference>("system");

<ScopedTheme theme={preference}>
  <ColorModePicker value={preference} onValueChange={setPreference} />
</ScopedTheme>;
```

By default it has two chips, `system` being a lock on the one it resolves to;
`variant="with-system"` gives `system` its own. Translate it with `lightLabel`,
`darkLabel`, `systemLabel`, `followingSystemLabel` and `aria-label`.

Never put it on a `lowered` ground, such as an `AppSidebar`: its track is that same
ground. Use a `Select` `variant="tonal"` there
(alouette-app-shell/references/app-sidebar-layout.md).

## ColorSwatchPicker

One color among a fixed set: the color of a label, a calendar or a project, or the
accent of the app. It has the API of the single-select groups, without `accent`,
and is named with `aria-label` or `aria-labelledby`.

```tsx
import { ColorSwatch, ColorSwatchPicker } from "alouette";

<ColorSwatchPicker
  aria-label="Label color"
  value={color}
  onValueChange={setColor}
>
  <ColorSwatch value="info" accent="info" label="Blue" />
  <ColorSwatch value="success" accent="success" label="Green" />
  <ColorSwatch value="violet" color="#7c3aed" label="Violet" />
</ColorSwatchPicker>;
```

A swatch takes one of:

- `accent`: an accent of the theme, `neutral` included. It follows the color mode
  and a custom palette, so store the accent's name and render what carries the color
  with the `accent` prop or an `AccentScope`.
- `color`: a color the app owns, the same in both modes. In hex (`#rgb` or
  `#rrggbb`) only, or the check on it may be unreadable.
- `preview`: an element filling the disc, when a hex does not tell the color: a
  translucent one, an outline, a class of the app's theme. Display only. The check
  takes the ink of the text, which follows the color mode; over an opaque preview
  that does not, say which ink reads on it with `ink="light"` or `ink="dark"`.
- `icon`: a glyph in place of a color, for "no color".

`label` names the color, never its hex code: it is what a screen reader reads, and
it is not shown. Show the name of the selected color beside the group when it
matters to everyone. A choice that no disc tells ("Automatic", "Same as the page")
shows it with `withLabel`, on a line of its own:

```tsx
<ColorSwatchPicker
  aria-label="Background"
  value={background}
  onValueChange={setBackground}
>
  <ColorSwatch
    withLabel
    value="none"
    icon={<ProhibitRegularIcon />}
    label="No color"
  />
  <ColorSwatch
    value="veil"
    preview={<View className="flex-1 bg-[#7c3aed40]" />}
    label="Pale violet"
  />
  <ColorSwatch
    value="banner"
    preview={<View className="flex-1 bg-banner" />}
    ink="light"
    label="Banner"
  />
  <CustomColorSwatch label="Other color" />
</ColorSwatchPicker>
```

`CustomColorSwatch`, the last child, lets the user pick any other color. The value
is then the color itself, in `#rrggbb`. It is selected, and shows the color,
whenever the value is a hex color that no swatch has.

- On web it opens the browser's color picker, on a press, Enter or Space: the arrow
  keys only move the focus to it. `onValueChange` is called for every color the
  user goes through while the picker is open, so debounce a save.
- Native has no such picker: the swatch is rendered only while the value is a
  custom color, to show it.

## In a form

Render any group from a `FormField` `render` prop and wire `FormItem`'s state to
the group, not to its options: `value={field.value}` +
`onValueChange={field.onChange}` (`values` / `onValuesChange` for checkboxes) +
`aria-labelledby={labelId}` + `aria-describedby={describedBy}` +
`invalid={invalid}`, plus `aria-required={required}` on the radio groups and
`ColorSwatchPicker` (not on checkboxes). No `ref`.

A standalone `Checkbox` (accepting terms), a `CheckboxButton` and a `Switch` take
the same `invalid`, `aria-describedby` and `aria-required` themselves. The first
two keep their own `label` as their name, so they skip `labelId`; the switch
takes `aria-labelledby={labelId}`.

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
