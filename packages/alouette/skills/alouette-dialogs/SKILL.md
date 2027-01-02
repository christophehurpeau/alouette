---
name: alouette-dialogs
description: >
  Content above the screen: Modal for a general dialog, Drawer for a panel
  sliding from an edge of the screen, AlertDialog and its presets for a
  confirmation or an acknowledgement, async ones included, Popover for content
  that must escape a clipping ancestor. Load when adding a modal, a drawer, a
  side sheet, a bottom sheet, a filter panel, a mobile navigation menu, a
  confirmation, an alert dialog, or a custom dropdown panel. A list of actions
  off a trigger is alouette-menus.
sources:
  - packages/alouette/src/ui/containers/Modal.tsx
  - packages/alouette/src/ui/containers/Drawer.tsx
  - packages/alouette/src/ui/containers/DialogPanel.tsx
  - packages/alouette/src/ui/containers/DialogOverlay.tsx
  - packages/alouette/src/ui/containers/AlertDialog.tsx
  - packages/alouette/src/ui/containers/Popover.tsx
  - packages/alouette/src/ui/containers/Popover.web.tsx
  - packages/alouette/src/ui/containers/PortalAccentScope.tsx
  - packages/alouette/src/ui/containers/Modal.stories.tsx
  - packages/alouette/src/ui/containers/Drawer.stories.tsx
  - packages/alouette/src/ui/containers/AlertDialog.stories.tsx
  - packages/alouette/src/ui/containers/Popover.stories.tsx
  - packages/alouette/src/ui/containers/useDocumentScrollLock.web.ts
---

This skill builds on alouette-theming (accents) and alouette-actions (the footer
buttons). Read them first.

# alouette — Dialogs

`Modal` is a themed, accessible overlay you control with `visible` / `onClose`.
`AlertDialog` builds on it for the confirm/alert/required decision pattern with a
prebuilt footer. Backdrop, Escape, Android back, focus, scroll lock and keyboard
avoidance are handled.

## Setup

```tsx
import { Button, DecisionBar, Modal } from "alouette";

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button text="Open" onPress={() => setOpen(true)} />
      <Modal
        visible={open}
        onClose={() => setOpen(false)}
        title="Details"
        footer={
          <DecisionBar
            primary={<Button text="Done" onPress={() => setOpen(false)} />}
          />
        }
      >
        <Text>Body content.</Text>
      </Modal>
    </>
  );
}
```

## Core Patterns

### Modal header, body and footer

`title` is **required**: it is the visible heading and the accessible name (there
is no `aria-label`). Use `hideCloseButton` to drop the corner close button (the
modal stays dismissible), `role="alertdialog"` for an interruption that requires
an explicit response.

The header and the `footer` stay put while the body scrolls: don't rebuild that
with an absolutely-positioned bar or a scroll listener.

`size` is `"sm"`, `"md"` (default) or `"lg"` for a dialog as tall as its content,
and `"full"` for what needs the whole screen (a diff, a document, a map). The body
scrolls at every size, so no `ScrollView` inside; in `"full"`, a short body fills the
panel with `grow`. On native, `"full"` needs the app's `SafeAreaProvider`.

`headerActions` holds the controls acting on the content (refresh, a display mode),
beside the close button: neutral `soft` `IconButton`s, of `size="sm"` in a `"sm"`
modal. The actions ending the dialog go in `footer`.

```tsx
<Modal
  size="full"
  visible={open}
  onClose={close}
  title="Changes"
  headerActions={
    <IconButton
      accent="neutral"
      variant="soft"
      icon={<ArrowsClockwiseRegularIcon />}
      aria-label="Refresh"
      onPress={refresh}
    />
  }
>
  {diff}
</Modal>
```

The footer always carries one primary action with button material; a neutral
`soft` button is only ever the secondary action beside it, so a lone "Close" is a
plain `tonal` `Button`. The actions go in a `DecisionBar` (alouette-actions), which
fixes their order. `footer` takes any other content too, for a footer that is not
a decision (a hint, a link beside the actions).

```tsx
<Modal
  visible={open}
  onClose={close}
  title="Save changes?"
  footer={
    <DecisionBar
      dismissText="Discard"
      onDismiss={discard}
      primary={
        <ActionButton
          expectedDurationMs={1_000}
          text="Save"
          onPress={save}
          errorToMessage={toMessage}
        />
      }
    />
  }
>
  …
</Modal>
```

### Drawer — a panel at an edge of the screen

`Drawer` takes the header, `footer` and `visible` / `onClose` of `Modal`, and
slides from its `side`: `"right"` (default) for a detail pane or filters,
`"left"` for the navigation of a phone, `"bottom"` for a bottom sheet, as tall as
its content. The body scrolls, so no `ScrollView` inside. `size` caps the width of
a side drawer.

```tsx
<Drawer
  visible={open}
  onClose={close}
  title="Filters"
  footer={
    <DecisionBar
      dismissText="Clear"
      onDismiss={clear}
      primary={<Button text="Apply" onPress={apply} />}
    />
  }
>
  {filters}
</Drawer>
```

- `Modal`: a question, or a short task that interrupts the screen.
- `Drawer`: what is read or edited beside the screen it came from. It is modal
  too: the page behind it cannot be used until it closes.
- `PeekRail` (alouette-app-shell): a column of the page itself, usable along with
  the rest, which folds away when the width runs out.

A navigation in a drawer closes it from the `onPress` of its items: a route change
does not. On native, a drawer needs the app's `SafeAreaProvider`.

### AlertDialog — confirmations

Prefer the icon-fixed presets; each takes every `AlertDialog` prop except `icon`.
The `variant` selects the footer:

- `"confirm"` (default) — `onConfirm` + `onCancel`, a Cancel and a Confirm button.
- `"alert"` — `onClose`, a single acknowledge button.
- `"required"` — `onConfirm`, a single action; **cannot** be dismissed by
  backdrop/Escape/back (the user must respond).

`accent` themes the icon and the primary button. Each preset defaults to its
meaning — `WarningAlertDialog` to `"warning"`, `InfoAlertDialog` to `"info"`,
`SuccessAlertDialog` to `"success"` — and `QuestionAlertDialog`, the
confirmation of an action that usually destroys something, to `"danger"`, like
the base `AlertDialog`. Pass `accent` for a question that risks nothing
(`"success"` for a merge, `"brand"` for a choice).

```tsx
import { QuestionAlertDialog, WarningAlertDialog } from "alouette";

<QuestionAlertDialog
  expectedDurationMs={1_000}
  visible={confirming}
  title="Delete project?"
  confirmText="Delete"
  onConfirm={handleDelete}
  onCancel={() => setConfirming(false)}
>
  This permanently removes the project and its data.
</QuestionAlertDialog>

<WarningAlertDialog
  variant="alert"
  visible={notice}
  title="Session expired"
  onClose={() => setNotice(false)}
>
  Please sign in again.
</WarningAlertDialog>
```

`primaryAction="cancel"` puts the weight on Cancel, for an irreversible action
where backing out is the expected answer (delete an account, discard work, stop a
running process).

```tsx
<WarningAlertDialog
  expectedDurationMs={1_000}
  primaryAction="cancel"
  visible={confirming}
  title="Delete account"
  confirmText="Delete"
  onConfirm={deleteAccount}
  onCancel={() => setConfirming(false)}
>
  Your account and its data are erased immediately.
</WarningAlertDialog>
```

`confirmDisabled` disables the confirm button (e.g. while a form is invalid).
Button labels default to Confirm/Cancel (confirm), OK (alert/required).

### Content beside the description

`children` is the description: it is wrapped in a `Paragraph` and announced as
the dialog's `aria-describedby`, so it takes copy only. What the decision needs
besides it — a field completing what is confirmed, the list of items affected —
goes in `content`, rendered under the description and outside it. The caller
owns the field's state and reads it in `onConfirm`.

```tsx
<QuestionAlertDialog
  expectedDurationMs={1_000}
  visible={confirming}
  accent="success"
  title="Merge this pull request?"
  confirmText="Squash and merge"
  confirmDisabled={commitTitle.trim() === ""}
  content={
    <FormItem
      label="Commit message"
      render={({ labelId, describedBy, invalid, required }) => (
        <InputText
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-required={required}
          invalid={invalid}
          value={commitTitle}
          onChangeText={setCommitTitle}
        />
      )}
    />
  }
  onConfirm={() => merge(commitTitle)}
  onCancel={close}
>
  #42 goes into main.
</QuestionAlertDialog>
```

A field never goes in `children`: inside a `Paragraph` it is invalid on native
and read out as the description.

### Async confirmations

`onConfirm` (confirm and required variants) may return a promise: the button shows
its state and the dialog locks until it settles. Do **not** hand-roll this with
`confirmDisabled` and local state. `expectedDurationMs` is the order of magnitude
of that promise (alouette-actions).

Pass `errorToMessage` to show a rejection in the footer, with the dialog left
open for a retry; without it a failure only flips the button to its failed state.
The dialog never closes itself on success: close it once the promise resolves.

```tsx
<WarningAlertDialog
  expectedDurationMs={1_000}
  visible={confirming}
  title="Delete project"
  confirmText="Delete"
  errorToMessage={(error) =>
    error instanceof Error ? error.message : t("unknownError")
  }
  onConfirm={async () => {
    await deleteProject();
    setConfirming(false);
  }}
  onCancel={() => setConfirming(false)}
>
  This permanently removes the project and its data.
</WarningAlertDialog>
```

### Popover — content above a clipping ancestor

`Popover` renders `children` above everything, outside the clipping of any
`overflow-hidden` ancestor (a `surface` is one). It brings **no** panel chrome, so
wrap the content in a `surface-popover` `Box`.

```tsx
import type { ComponentRef } from "react";
import { Box, IconButton, Popover, View } from "alouette";

const anchorRef = useRef<ComponentRef<typeof View>>(null);
const [open, setOpen] = useState(false);

<View ref={anchorRef}>
  <IconButton aria-label="More" onPress={() => setOpen(true)} … />
</View>
<Popover
  open={open}
  anchorRef={anchorRef}
  aria-label="Actions"
  onClose={() => setOpen(false)}
>
  <Box className="surface-popover">{menu}</Box>
</Popover>;
```

- **web** — positioned at `anchorRef`, following it through scrolling and kept
  inside the viewport. `side` is `"bottom"` by default and never flips for lack of
  room: pass `"top"` for a trigger pinned at the bottom of the viewport, `"left"` /
  `"right"` beside a vertical strip. `align` picks the anchor edge it lines up with
  (`"end"` for a small trigger near the right edge). `width` is `"anchor"` by
  default (as wide as the anchor), `"content"` for a menu wider than its trigger,
  or `"atLeastAnchor"`; cap the last two with a `max-w-[…]` on the panel or a long
  line never wraps.
- **native** — `anchorRef`, `side`, `align` and `width` are ignored: the content is
  a full-screen overlay. `placement` is `"center"` (default) for content of fixed
  height, `"top"` when it resizes while open (a filtered list).

`onClose` receives why: `"escape"` or `"outsidePress"`, for content that discards
on one and keeps on the other.

`aria-label` names the overlay, which then takes the `dialog` role; leave it out
when the content is itself a named widget, such as a `menu` or a `listbox`.

For a list of actions hanging off a trigger, use `Menu` + `MenuItem`
(alouette-menus/SKILL.md), which adds the roles, the keyboard and close-on-select.

## Common Mistakes

### MEDIUM Putting the action buttons in children instead of footer

Wrong:

```tsx
<Modal visible={open} onClose={close} title="Details">
  <Text>…</Text>
  <View className="flex-row justify-end gap-m">
    <Button text="Done" onPress={close} />
  </View>
</Modal>
```

Correct:

```tsx
<Modal
  visible={open}
  onClose={close}
  title="Details"
  footer={<DecisionBar primary={<Button text="Done" onPress={close} />} />}
>
  <Text>…</Text>
</Modal>
```

A row placed in `children` scrolls away with the body.

### MEDIUM Wrapping the Modal or Drawer element in AccentScope

Wrong:

```tsx
<AccentScope accent="danger">
  <Modal visible={open} onClose={close} title="Delete project">
    …
  </Modal>
</AccentScope>
```

Correct:

```tsx
<Modal accent="danger" visible={open} onClose={close} title="Delete project">
  …
</Modal>
```

The panel renders through a portal, so a surrounding scope never reaches it. For
another portalled overlay: `PortalAccentScope` (alouette-theming).

### HIGH Building a confirmation out of a raw Modal

Wrong: a `Modal` with hand-placed Cancel/Confirm buttons and manual `role`.

Correct:

```tsx
<QuestionAlertDialog
  expectedDurationMs={1_000}
  visible={open}
  title="Discard changes?"
  onConfirm={discard}
  onCancel={close}
/>
```

Reach for `Modal` directly only for non-decision content.
