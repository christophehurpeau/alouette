---
name: alouette-actions
description: >
  Everything the user presses: Button, IconButton, ActionButton for an async
  press (pending, success and failure states), Action for any other pressable,
  DecisionBar for the actions ending a decision (a dialog footer, a form's
  Cancel and Save), ToggleButton for one that stays pressed, Toolbar for the
  controls acting on one text, table or selection, link buttons and inline
  text links, Tooltip, and PressableBox / PressableListItem for a
  custom pressable card or row. Load for buttons, an async action, dialog or
  form actions, a formatting or bulk actions bar, text links, a tooltip, a
  disabled button with a reason, a toggle, or a pressable card or list row. Menus of actions are
  alouette-menus.
sources:
  - packages/alouette/src/ui/actions/DisabledReasonTooltip.tsx
  - packages/alouette/src/ui/actions/Button.tsx
  - packages/alouette/src/ui/actions/ActionButton.tsx
  - packages/alouette/src/ui/actions/usePressAsync.ts
  - packages/alouette/src/ui/actions/useAction.ts
  - packages/alouette/src/ui/actions/Action.tsx
  - packages/alouette/src/ui/actions/ActionErrorMessage.tsx
  - packages/alouette/src/ui/actions/DecisionBar.tsx
  - packages/alouette/src/ui/actions/IconButton.tsx
  - packages/alouette/src/ui/actions/ToggleButton.tsx
  - packages/alouette/src/ui/actions/TooltipIconButton.tsx
  - packages/alouette/src/ui/actions/Toolbar.tsx
  - packages/alouette/src/ui/actions/ToolbarGroup.tsx
  - packages/alouette/src/ui/actions/ToolbarSeparator.tsx
  - packages/alouette/src/ui/actions/PressableBox.tsx
  - packages/alouette/src/ui/actions/PressableListItem.tsx
  - packages/alouette/src/ui/actions/LinkText.tsx
  - packages/alouette/src/ui/actions/LinkTextFrame.tsx
  - packages/alouette/src/ui/containers/Tooltip.tsx
  - packages/alouette/src/ui/containers/Tooltip.web.tsx
  - packages/alouette/src/ui/containers/mergeTooltipTriggerProps.ts
---

This skill builds on alouette-theming. Read it first for the accent model.

# alouette — Actions

Buttons and pressables carry their hover, press, focus and disabled states.
`size="lg"` is the prominent call to action of a landing page or a hero, never a
size for an action among others. Without an `accent`, a `Button` takes the accent
of the nearest accent scope (a `Modal`, `Box` or `AccentScope`), and `"brand"`
outside one. In the `actions` of a `Message`, it is neutral.

**The secondary action is neutral `soft`.** Beside a call to action, the other one
is `accent="neutral" variant="soft"`, a neutral text button, never a neutral
`tonal` twin of it and never `outlined`.

## Setup

```tsx
import { Button } from "alouette";
import { CheckRegularIcon } from "alouette-icons/phosphor-icons/Check";

<Button text="Save" icon={<CheckRegularIcon />} onPress={save} />;
```

## Core Patterns

### Button accents

```tsx
<Button text="Save" />                                 {/* tonal, brand */}
<Button accent="neutral" text="Menu" />                   {/* tonal, neutral */}
<Button accent="neutral" variant="soft" text="Cancel" />  {/* the secondary action */}
<Button accent="danger" text="Delete" />
<Button variant="filled" text="Publish" />              {/* the accent's fill */}
<Button size="sm" text="Small" />
<Button size="lg" variant="filled" text="Get started" />  {/* the hero call to action */}
```

- `tonal`, the default, is the material of an action button.
- `accent="neutral"` alone is for a lone action that must not carry the accent (a
  `Menu` trigger, a field array's Add, a `Modal` footer's single "Close"). Beside
  a primary action it becomes `variant="soft"`.
- `filled` is for the one action that must dominate.
- **On an accented surface** (`<Box accent className="surface">`, a
  `GradientBackground`) a lone `tonal` button is `accent="neutral"`, and the
  accented action is `filled` or `soft`: an accented `tonal` one dissolves into
  the surface. A `Modal` or `AlertDialog` panel is a neutral ground, so it keeps
  an accented `tonal` confirm.
- `soft` is also for an icon-only control inside a component's own frame, a
  header pressable or a menu row. A row built on `<PressableBox variant="soft">`
  keeps its label color on hover: never flip it to `text-on-accent`.
- `outlined` has no default use: a row of equal-weight actions in a dense
  toolbar, at most.

```tsx
<Box accent="danger" className="surface">
  <Button accent="neutral" variant="soft" text="Keep" onPress={keep} />
  <Button variant="filled" accent="danger" text="Delete" onPress={remove} />
</Box>
```

### Async action — prefer ActionButton

For a direct action whose `onPress` is async (delete, retry, publish; a form
submit uses `FormSubmitButton`), use `ActionButton`: it runs the promise, shows
its state in the button, and renders a rejection under it through the required
`errorToMessage`. Its `SplitButton` counterpart is `ActionSplitButton`
(alouette-menus/SKILL.md). Any other pressable (an `IconButton`) takes the
promise as one `action` prop, from `Action` or `useAction`
([references/async-actions.md](references/async-actions.md)).

```tsx
import { ActionButton } from "alouette";

<ActionButton
  expectedDurationMs={1_000}
  accent="danger"
  text="Delete"
  onPress={async () => deleteItem(id)}
  errorToMessage={(error) =>
    error instanceof Error ? error.message : "Failed"
  }
/>;
```

`expectedDurationMs` is the order of magnitude, in ms, the promise should take
(`100`, `1_000`, `10_000`, any value). Read it from what the backend does for that
call on a fast network, never from the action's name: a save can take 100 ms. In
doubt, the lowest.

Inside a raised surface (a `surface` card, a modal panel), pass
`errorMessageVariant="flat"` so the error does not read as a card on a card. When
the result shows by itself ("Load more"), `outcomeOf={() => "neutral"}` drops the
success icon.

Don't drive loading UI yourself (spinner + manual `disabled`): when the state
comes from elsewhere (a store, a form), set `Button`'s `state`.

### Icon-only button

```tsx
import { IconButton } from "alouette";
import { XRegularIcon } from "alouette-icons/phosphor-icons/X";

<IconButton icon={<XRegularIcon />} aria-label="Close" onPress={close} />;
```

When the glyph alone does not say what the button does, use `TooltipIconButton`:
the same props, and the `aria-label` shown on hover and keyboard focus on web.
Don't wrap an `IconButton` in a `Tooltip` repeating its own label: a screen reader
then reads it twice.

```tsx
import { TooltipIconButton } from "alouette";
import { RowsRegularIcon } from "alouette-icons/phosphor-icons/Rows";

<TooltipIconButton
  icon={<RowsRegularIcon />}
  aria-label="Show unified diff"
  onPress={showUnified}
/>;
```

### Disabled with a reason

When an action is unavailable for a reason the user should know, pass
`disabledReason` to `Button`, `IconButton` or `ActionButton` rather than
`disabled`. A non-empty reason disables the button, describes it to assistive
tech, and shows in a tooltip on hover on web.

```tsx
<Button
  text="Archive"
  disabledReason={
    isDeploying ? "A deployment of this project is still running" : null
  }
  onPress={archive}
/>
```

Don't wrap a disabled button in a DOM element carrying `title`, nor in a
`Tooltip` to move the panel: `tooltipSide` does that (`"left"` in a strip pinned
to the right edge). Any other element is described by a `Tooltip`:
[references/tooltip.md](references/tooltip.md).

### Icon weight on interaction

`Button`, `IconButton` and `MenuItem` take an optional `activeIcon`, usually the
duotone twin of `icon`, shown while the control is hovered, focused or pressed.

```tsx
import {
  ArrowLeftDuotoneIcon,
  ArrowLeftRegularIcon,
} from "alouette-icons/phosphor-icons/ArrowLeft";

<Button
  text="Back"
  icon={<ArrowLeftRegularIcon />}
  activeIcon={<ArrowLeftDuotoneIcon />}
  onPress={goBack}
/>;
```

A button that stays pressed is a `ToggleButton`, never a `Button` switching
`variant` or `accent` on its own state
([references/toggle-button.md](references/toggle-button.md)).

### Pressable surfaces

`PressableBox` is the container every custom pressable starts from (the same
`variant`s as a button); `PressableListItem` is a row with a trailing caret.
These, and the link components below, are how something becomes interactive,
never by wrapping a display-only component (`Badge`, `Bullet`, `Text`) in a
`Link` or `Pressable` (alouette-styling/SKILL.md).

```tsx
import { PressableBox, PressableListItem, Text } from "alouette";

<PressableBox onPress={open}>
  <Text>Custom card</Text>
</PressableBox>

<PressableListItem aria-label="Open Add dark mode" onPress={open}>
  <Text className="font-body-bold">Add dark mode</Text>
</PressableListItem>;
```

A `PressableListItem` holding more than a title needs `aria-label`, else the
row is announced as every label, badge and date it holds. `href` makes either
one a real link. Rows carry their own ground and shadow, so a list of them stands
on the screen ground, never inside a `surface` card, and the list spaces them
(`<View className="gap-xs">`). A row running a promise takes `action`.

Row `actions`, valid nesting roles, `href` routing, styling children from the
pressable's state: [references/pressable-surfaces.md](references/pressable-surfaces.md).

### Link buttons

```tsx
import { ExternalLinkButton, ExternalLinkText, InternalLinkButton, LinkText } from "alouette";

<ExternalLinkButton href="https://example.com" text="Open" />
<InternalLinkButton href="/settings" text="Settings" />
```

`InternalLinkButton` is a real link on web, and native routes from `onPress`: wrap it
in expo Router's `<Link asChild>`, which handles both. An `onPress` of the app's that
navigates calls `event.preventDefault()`, or the page reloads over it.

`LinkText` and `ExternalLinkText` are the inline counterparts, for a link inside a
text flow rather than a call to action. `LinkText` goes to an in-app destination
in the same way, `ExternalLinkText` leaves the app. Both nest in a
`Text` or `Paragraph` and wrap with it. Primary navigation between screens is a
`NavBar`, not a text link (alouette-navigation/SKILL.md); how an external link
opens: alouette-external-links/SKILL.md.

```tsx
<LinkText href="/settings" text="Account settings" />
```

### Menu of secondary actions

Secondary, rare or destructive actions go in a `Menu` rather than a row of
buttons; alternative actions behind one button are a `SplitButton`
(alouette-menus/SKILL.md).

### Decision bar

The actions ending a decision — a `Modal` footer, an inline form's Cancel and
Save, a reply box — are a `DecisionBar`, never a hand-built row: it orders and
aligns them the same way everywhere. A lone "Close" is a `DecisionBar` with only
a `primary`.

```tsx
import { ActionButton, DecisionBar } from "alouette";

<DecisionBar
  dismissText="Discard"
  onDismiss={close}
  alternative={
    <ActionButton
      expectedDurationMs={1_000}
      accent="neutral"
      text="Save draft"
      onPress={saveDraft}
      errorToMessage={toMessage}
    />
  }
  primary={
    <ActionButton
      expectedDurationMs={1_000}
      text="Publish"
      onPress={publish}
      errorToMessage={toMessage}
    />
  }
/>;
```

- `primary` is required: an `ActionButton` for an async action, a
  `FormSubmitButton` in a `Form`, a plain `Button` for a synchronous one.
- `onDismiss` makes the bar render the dismiss button itself, labelled
  `dismissText` ("Cancel" by default). `emphasis="dismiss"` gives it the weight
  when backing out is the expected answer: pass a `soft` primary then.
  `dismissDisabled` locks it while the primary is pending.
- `alternative` is one other way to commit ("Save draft" beside "Publish").
  Several alternatives are a `SplitButton` or a `Menu`.
- It holds only actions that end the decision. An editor's tools (attach,
  insert a template) are not part of it: lay the editor's `Toolbar` beside it.

### Toolbar

The controls acting on one thing (the formatting of a text, the selected rows of
a table, the display of a log) are a `Toolbar`, never a `View` row: on web it is
one Tab stop with the arrow keys between its controls. Any control goes in as it
is, icon buttons as `soft`.

```tsx
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  TooltipIconButton,
} from "alouette";
import { LinkSimpleRegularIcon } from "alouette-icons/phosphor-icons/LinkSimple";
import { TextBRegularIcon } from "alouette-icons/phosphor-icons/TextB";
import { TextItalicRegularIcon } from "alouette-icons/phosphor-icons/TextItalic";

<Toolbar aria-label="Formatting">
  <ToolbarGroup>
    <TooltipIconButton
      variant="soft"
      icon={<TextBRegularIcon />}
      aria-label="Bold"
      onPress={toggleBold}
    />
    <TooltipIconButton
      variant="soft"
      icon={<TextItalicRegularIcon />}
      aria-label="Italic"
      onPress={toggleItalic}
    />
  </ToolbarGroup>
  <ToolbarSeparator />
  <TooltipIconButton
    variant="soft"
    icon={<LinkSimpleRegularIcon />}
    aria-label="Link"
    onPress={insertLink}
  />
</Toolbar>;
```

- It draws no surface: put it in the card or on the ground of what it acts on. In
  a row beside a title, give it `className="flex-1"`, so it scrolls sideways when
  the row is too narrow instead of overflowing it.
- `className="ml-auto"` on a `ToolbarGroup` sends it to the end of the bar.
- `orientation="vertical"` is a strip along an edge: use `tooltipSide` on its
  buttons, and keep text fields and selects out of it.
- A few unrelated buttons are not a toolbar, and neither is a single choice
  (`RadioButtonGroup`, alouette-inputs/SKILL.md) nor a navigation
  (alouette-navigation/SKILL.md).

## Common Mistakes

### HIGH Passing the button label as children instead of text

Wrong:

```tsx
<Button>Save</Button>
```

Correct:

```tsx
<Button text="Save" />
```

`Button` renders its label from the required `text` prop (plus an optional `icon`
prop); children are ignored, so `<Button>Save</Button>` shows no label.

### HIGH A tonal or `outlined` secondary button

Wrong:

```tsx
<Button accent="neutral" text="Cancel" onPress={close} />
<Button text="Save" onPress={save} />

<Button variant="outlined" text="Cancel" onPress={close} />
<Button text="Save" onPress={save} />
```

Correct:

```tsx
<Button accent="neutral" variant="soft" text="Cancel" onPress={close} />
<Button text="Save" onPress={save} />
```

A neutral `tonal` or `outlined` Cancel reads as a second equal choice, and the
`tonal` one dissolves into a `Modal` panel.

### HIGH A hand-built row of decision buttons

Wrong:

```tsx
<View className="flex-row gap-xs">
  <Button text="Save" onPress={save} />
  <Button accent="neutral" variant="soft" text="Cancel" onPress={close} />
</View>
```

Correct:

```tsx
<DecisionBar
  dismissText="Cancel"
  onDismiss={close}
  primary={<Button text="Save" onPress={save} />}
/>
```

Each hand-built row picks its own order, and the app ends up with Save before
Cancel in one form and after it in the next.

### HIGH Using non-existent variant names

Wrong:

```tsx
<Button variant="contained" text="Cancel" />
<Button variant="primary" text="Save" />
```

Correct:

```tsx
<Button accent="neutral" variant="soft" text="Cancel" />
<Button accent="brand" text="Save" />
```

`variant` is the material (`"tonal" | "filled" | "outlined" | "soft"`), the
accent is chosen via `accent`.

### HIGH IconButton triggering an async action instead of ActionButton

Wrong:

```tsx
<IconButton
  icon={<TrashRegularIcon />}
  aria-label="Delete"
  onPress={async () => deleteItem(id)}
/>
```

Correct:

```tsx
<ActionButton
  expectedDurationMs={1_000}
  accent="danger"
  text="Delete"
  icon={<TrashRegularIcon />}
  onPress={async () => deleteItem(id)}
  errorToMessage={(error) =>
    error instanceof Error ? error.message : "Failed"
  }
/>
```

An icon alone doesn't communicate intent reliably — a visible text label is
required for any action with consequences, and a bare async `onPress` shows no
spinner nor rejection. A harmless action whose glyph says it (refresh) stays an
`IconButton`, given the promise through `Action`'s `action` prop.
