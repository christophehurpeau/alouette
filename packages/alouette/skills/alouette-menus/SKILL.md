---
name: alouette-menus
description: >
  Put several actions behind one trigger: Menu and MenuItem, SplitButton and
  ActionSplitButton (one button with a choice of which action it runs),
  FilterMenuChip, and CommandPalette (every command and destination of the app,
  reached by typing its name). Load when adding an overflow or "more" menu, a
  dropdown of actions, a kebab button, a context menu of a row, a button with a
  choice of methods, a row of filter chips, a command palette, a quick switcher,
  or a Cmd+K / Ctrl+K search.
sources:
  - packages/alouette/src/ui/actions/Menu.tsx
  - packages/alouette/src/ui/actions/MenuItem.tsx
  - packages/alouette/src/ui/actions/FilterMenuChip.tsx
  - packages/alouette/src/ui/actions/SplitButton.tsx
  - packages/alouette/src/ui/actions/SplitButtonOption.tsx
  - packages/alouette/src/ui/actions/ActionSplitButton.tsx
  - packages/alouette/src/ui/actions/CommandPalette.tsx
  - packages/alouette/src/ui/actions/CommandPaletteItem.tsx
  - packages/alouette/src/ui/actions/CommandPaletteSection.tsx
  - packages/alouette/src/ui/actions/useCommandPaletteShortcut.ts
  - packages/alouette/src/ui/actions/useCommandPaletteShortcut.web.ts
---

This skill builds on alouette-actions (the buttons a menu opens from). Read it
first.

# alouette — Menus

## Menu of secondary actions

Prefer a `Menu` over a row of buttons for actions that are secondary, rare or
destructive. Spread the params `render` gives you onto any pressable. `label` names
the menu; `header` renders above the items.

```tsx
import { IconButton, Menu, MenuItem, Separator } from "alouette";

<Menu
  label="Document actions"
  render={(triggerProps) => (
    <IconButton
      icon={<DotsThreeRegularIcon />}
      aria-label="Document actions"
      variant="soft"
      {...triggerProps}
    />
  )}
>
  <MenuItem label="Rename" icon={<PencilRegularIcon />} onPress={rename} />
  <Separator />
  <MenuItem label="Delete" accent="danger" onPress={remove} />
</Menu>;
```

A `MenuItem` closes the menu after its `onPress`. `accent="danger"` marks a
destructive action. `href` makes it a link, so expo Router's `<Link asChild>`
composes with it. `checked` makes the rows a set of choices. The keyboard is
handled.

An item whose action returns a promise takes `action` (from `useAction`)
instead of `onPress`, its `ActionErrorMessage` placed under the trigger
(alouette-actions/references/async-actions.md).

On web the panel hangs from the trigger's end edge. A full-width trigger takes
`align="start"` or `width="anchor"`; a trigger low on the screen takes `side="top"`,
since the side is never flipped. A long menu scrolls: don't cap its height or wrap
the items in a `ScrollView`.

The account menu of an application header is already built on it:
`AppHeaderAccount` and `AppSidebarAccount` take the `MenuItem`s as children
(alouette-app-shell/SKILL.md).

## FilterMenuChip — the trigger of a filter's menu

A row of filters (author, repository, checks) is a `FilterMenuChip` per filter, each
opening a `Menu` of `checked` `MenuItem`s. The chip shows the filter's `label` over
the chosen `value`, or the `placeholder` while none is set.

```tsx
import { FilterMenuChip, Menu, MenuItem } from "alouette";

<Menu
  label="Author"
  align="start"
  render={(trigger) => (
    <FilterMenuChip
      {...trigger}
      label="Author"
      value={author}
      placeholder="Any"
    />
  )}
>
  <MenuItem
    checked={author === undefined}
    label="Any author"
    onPress={() => setAuthor(undefined)}
  />
  <MenuItem
    checked={author === "alice"}
    label="alice"
    onPress={() => setAuthor("alice")}
  />
</Menu>;
```

Never a `Button` whose label is rewritten to `Author: alice`. Clearing one filter is
its menu's "Any" row, not a remove button inside the chip; the row's "Clear all" is
a neutral `soft` `Button` after the chips.

## SplitButton — one button, a choice of which action it runs

`SplitButton` is a button joined to a caret. The main button shows and runs the
selected option; the caret opens a menu that changes the selection **without
running it** (GitHub's merge button). Reach for it when several actions are
alternatives to one another and the user picks one, then commits — not for a
list of unrelated secondary actions, which is a `Menu`.

```tsx
import { SplitButton, SplitButtonOption } from "alouette";

<SplitButton
  menuLabel="Merge method"
  defaultValue="squash"
  onPress={(method) => merge(method)}
>
  <SplitButtonOption
    value="squash"
    label="Squash and merge"
    description="The 3 commits will be combined into one commit in the base branch."
  />
  <SplitButtonOption value="rebase" label="Rebase and merge" />
  <SplitButtonOption value="merge" label="Create a merge commit" disabled />
</SplitButton>;
```

- `value` (controlled, with `onValueChange`) or `defaultValue` is required and
  must name one of the options: its `label` is the main button's text.
- `menuLabel` names the group, the caret and the menu.
- `icon` leads the main button whichever option is selected. There is no `soft`
  variant.

When the action returns a promise, use `ActionSplitButton`, the counterpart of
`ActionButton`: same `errorToMessage`, `errorMessageVariant` and
`expectedDurationMs` (alouette-actions/SKILL.md).

```tsx
import { ActionSplitButton, SplitButtonOption } from "alouette";
import { PlayRegularIcon } from "alouette-icons/phosphor-icons/Play";

<ActionSplitButton
  expectedDurationMs={1_000}
  menuLabel="Resume options"
  defaultValue="terminal"
  icon={<PlayRegularIcon />}
  onPress={(target) => resume(target)}
  errorToMessage={(error) =>
    error instanceof Error ? error.message : "Failed"
  }
>
  <SplitButtonOption value="terminal" label="Resume" />
  <SplitButtonOption value="browser" label="Resume in a browser" />
</ActionSplitButton>;
```

## CommandPalette: every command, by its name

A dialog to run a command or reach a place by typing its name, over the whole
app. It repeats actions found elsewhere on screen, it never replaces them. A few
actions behind a visible trigger are a `Menu`; a value to pick in a form is a
`FilterableSelect` (alouette-inputs/SKILL.md).

```tsx
import {
  CommandPalette,
  CommandPaletteItem,
  CommandPaletteSection,
  useCommandPaletteShortcut,
} from "alouette";

const [visible, setVisible] = useState(false);
useCommandPaletteShortcut(() => setVisible(true));

<CommandPalette
  aria-label="Commands"
  visible={visible}
  onClose={() => setVisible(false)}
>
  <CommandPaletteSection title="Go to">
    <CommandPaletteItem
      label="Settings"
      icon={<GearRegularIcon />}
      keywords={["preferences", "account"]}
      href="/settings"
      onSelect={() => router.push("/settings")}
    />
  </CommandPaletteSection>
  <CommandPaletteSection title="Actions">
    <CommandPaletteItem label="Create project" hint="C" onSelect={create} />
  </CommandPaletteSection>
</CommandPalette>;
```

- `useCommandPaletteShortcut` binds Cmd+K (Ctrl+K outside Apple platforms) on web
  and does nothing on native. Always give a button opening the palette too: a
  phone has no shortcut. For other keys, bind them in the app.
- `onSelect` runs the item and the palette closes after it. `href` only adds what
  a link gives on web (open in another tab): `onSelect` still navigates.
- `hint` shows the item's own shortcut; binding that shortcut is the app's.
- There are no nested pages, no recent items and no ranking: the items show in the
  order given. For recent items, render them in a first section.

Results from a server: turn the filter off, and keep the previous items until the
next ones are there. Clear a controlled `query` in `onClose`.

```tsx
<CommandPalette
  aria-label="Search projects"
  visible={visible}
  query={query}
  onQueryChange={setQuery}
  filterItems={false}
  pending={isFetching}
  onClose={() => {
    setVisible(false);
    setQuery("");
  }}
>
  {projects.map((project) => (
    <CommandPaletteItem
      key={project.id}
      label={project.name}
      onSelect={() => openProject(project.id)}
    />
  ))}
</CommandPalette>
```

## Common Mistakes

### HIGH A component returning items inside a CommandPalette

Wrong:

```tsx
<CommandPalette …>
  <ProjectCommands />
</CommandPalette>
```

Correct:

```tsx
<CommandPalette …>
  {projects.map((project) => (
    <CommandPaletteItem key={project.id} label={project.name} onSelect={…} />
  ))}
</CommandPalette>
```

The palette reads its children without rendering them, and throws on a component:
call the hooks where the palette is rendered. Fragments are fine.

### MEDIUM Not spreading the trigger params onto the trigger

Wrong:

```tsx
<Menu label="Document actions" render={() => <IconButton … onPress={open} />}>
```

Correct:

```tsx
<Menu
  label="Document actions"
  render={(triggerProps) => (
    <IconButton aria-label="Document actions" icon={…} {...triggerProps} />
  )}
>
```

Without the params the menu never opens, or opens unanchored and unannounced.

### HIGH Anything but `SplitButtonOption` as a child of SplitButton

The children also render as the main button's label: a `Separator`, a `View` or a
text node would land inside it.

### MEDIUM A SplitButton whose options run immediately

If picking an entry should run it, the options are a `Menu` of `MenuItem`s next
to (or as the trigger of) a `Button`: a `SplitButton` row never runs its action.
Several alternatives to the primary action of a `DecisionBar` are one of the
two, never a row of extra buttons (alouette-actions/SKILL.md).
