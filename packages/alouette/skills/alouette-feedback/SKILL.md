---
name: alouette-feedback
description: >
  Tell the user what happened or what is going on, in place: InfoMessage,
  ConfirmationMessage, WarningMessage and ErrorMessage banners,
  ConnectionState for the network, progress bars and rings with a known or
  unknown percentage, skeleton placeholders, LoadingOverlay over content that
  refreshes, EmptyState. Load when showing inline status, alerts, dismissible
  notices, connection status, progress, a loading or refetching state, a busy
  region, or an empty list. A button or a form already renders its own failure.
sources:
  - packages/alouette/src/ui/feedback/Message.tsx
  - packages/alouette/src/ui/feedback/Message.stories.tsx
  - packages/alouette/src/ui/feedback/ConnectionState.tsx
  - packages/alouette/src/ui/feedback/ConnectionState.stories.tsx
  - packages/alouette/src/ui/feedback/LinearProgress.tsx
  - packages/alouette/src/ui/feedback/CircularProgress.tsx
  - packages/alouette/src/ui/feedback/useSimulatedProgress.ts
  - packages/alouette/src/ui/feedback/LoadingOverlay.tsx
  - packages/alouette/src/ui/feedback/LoadingOverlay.stories.tsx
  - packages/alouette/src/ui/feedback/useDelayedBusy.ts
  - packages/alouette/src/ui/feedback/useInertContent.ts
  - packages/alouette/src/ui/feedback/useInertContent.web.ts
  - packages/alouette/src/ui/feedback/progressbar.ts
  - packages/alouette/src/ui/feedback/EmptyState.tsx
  - packages/alouette/src/ui/feedback/EmptyState.stories.tsx
  - packages/alouette/scripts/build-css.ts
---

This skill builds on alouette-theming. Read it first for the accent model.

# alouette — Feedback messages

`Message` is an accent-themed banner with an icon and optional dismiss button.
Prefer the presets `InfoMessage` / `ConfirmationMessage` / `WarningMessage` /
`ErrorMessage`, which set the accent and icon for you.

alouette has no toast or snackbar, by design: a notice that floats outside the
flow and disappears on its own is easily missed. Never build one or add a
library for it. Put the feedback where the user acted or where the content
changed: `ActionButton` shows the outcome of its own press (alouette-actions),
a `Message` sits beside what it is about.

## Setup

```tsx
import { InfoMessage } from "alouette";

<InfoMessage>Your changes were saved.</InfoMessage>;
```

## Core Patterns

### Presets

```tsx
import { InfoMessage, ConfirmationMessage, WarningMessage, ErrorMessage } from "alouette";

<InfoMessage>Heads up.</InfoMessage>           {/* accent="info"    */}
<ConfirmationMessage>Saved.</ConfirmationMessage> {/* accent="success" */}
<WarningMessage>Careful.</WarningMessage>       {/* accent="warning" */}
<ErrorMessage>Payment failed.</ErrorMessage>   {/* accent="danger"  */}
```

### Dismissible message

`onDismiss` and `dismissIconAriaLabel` must be provided together:

```tsx
<WarningMessage onDismiss={hide} dismissIconAriaLabel="Dismiss">
  Low disk space.
</WarningMessage>
```

### Actions — `actions`

Put the message's actions in its `actions` prop, never as siblings beside or
under the banner. They render inside the frame, below the text, right-aligned.
Use a `DecisionBar` for a decision (Cancel and a primary action), a single
`Button` otherwise.

A button there is neutral by default: the banner already carries the accent, and
an accented `tonal` button dissolves into it. Pass an `accent` only for an action
that has its own, such as a deletion, with `variant="filled"`.

```tsx
<WarningMessage
  onDismiss={hide}
  dismissIconAriaLabel="Dismiss"
  actions={
    <DecisionBar
      primary={
        <Button variant="filled" accent="danger" text="Delete" onPress={remove} />
      }
      onDismiss={hide}
    />
  }
>
  Deleting this project also deletes its 12 documents.
</WarningMessage>

<InfoMessage actions={<Button text="Review" onPress={review} />}>
  A newer version is available.
</InfoMessage>
```

### Elevation — `variant`

A message is its own raised layer by default. Pass `variant="flat"` **only** when it
is already inside a raised surface (a `Modal`/`AlertDialog` panel, a `surface`
card, a `PressableListItem` row), where a second elevation reads as a card stacked
on a card. Even there, prefer laying the message out on the screen background when
the layout allows it.

```tsx
<ErrorMessage>Payment failed.</ErrorMessage>              {/* on the page */}

<Box className="surface">
  <Text>Billing</Text>
  <ErrorMessage variant="flat">Payment failed.</ErrorMessage> {/* inside a card */}
</Box>
```

`AlertDialog` already renders its failure flat; `ActionButton` takes
`errorMessageVariant`.

### Announcing a message — `role`

A message has no live-region role by default. One rendered **in response to
something** (a failure after a press, a save) passes `role`: `"alert"` for a
failure or a warning, announced as soon as it mounts; `"status"` announces its text
changing while it stays mounted. `ActionButton`, `ActionErrorMessage` and
`AlertDialog` already announce their failure: don't add a second one.

```tsx
<View className="gap-xs">
  <Button text="Save" onPress={save} />
  {failed ? <ErrorMessage role="alert">Saving failed.</ErrorMessage> : null}
</View>
```

The body is a `Paragraph` (a `<p>` on web): pass inline content only — text,
nested `Text`, `Code`, links.

### Custom Message (other accents / icons)

The four presets cover `info` / `success` / `warning` / `danger`. For a
different accent or a custom icon, use the base `Message` with an explicit
`accent` and `icon`. `size` is `"sm" | "md" | "lg"`.

```tsx
import { Message } from "alouette";
import { XCircleRegularIcon } from "alouette-icons/phosphor-icons/XCircle";

<Message accent="brand" icon={<XCircleRegularIcon />} size="lg">
  Custom banner.
</Message>;
```

## Connection status banner

`ConnectionState` is a thin banner that stays hidden while `connected` and slides
down when `connecting` or `disconnected`, announced to assistive tech. Its accent
follows `state`. Wrap it in a `relative overflow-hidden` parent: it is absolutely
positioned at the top and slides in from outside.

```tsx
import { ConnectionState } from "alouette";

<ConnectionState state={status}>
  {status === "connected" ? "Connected" : "Reconnecting…"}
</ConnectionState>;
```

`state={null}` renders nothing. `children` is the required label, on one line.

## Which loading state

| What is waited for                                         | Use                                                                              |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Content that is not there yet (a first fetch)              | `skeleton` blocks                                                                |
| Content already there, not to be used until it is replaced | `LoadingOverlay`                                                                 |
| Content already there, still usable meanwhile              | `IndeterminateLinearProgress`                                                    |
| A task of its own (an upload, a sync)                      | `LinearProgress` / `CircularProgress`, or their `Indeterminate…` form            |
| The action of a button                                     | `ActionButton` (alouette-actions), `FormSubmitButton` in a form (alouette-forms) |

## Progress indicators

`LinearProgress` (a thin bar pinned to the top of its positioned ancestor) and
`CircularProgress` (a ring) show a **known** percentage: `progress` is 0-100, and
`hidden` fades them out without unmounting.

```tsx
import { LinearProgress, CircularProgress } from "alouette";

<CircularProgress progress={uploaded} accent="brand" size="md" />

<Box className="relative overflow-hidden">
  <LinearProgress progress={uploaded} hidden={uploaded >= 100} />
</Box>
```

Name what is progressing with `aria-label` or `aria-labelledby`:

```tsx
<CircularProgress progress={uploaded} aria-label="Uploading photo" />
```

For an **unknown** percentage (reconnecting, a page transition, a background
fetch), use `IndeterminateLinearProgress` / `IndeterminateCircularProgress`, which
take `loading` instead. Keep them mounted and toggle `loading`: unmounting on
completion cuts the exit animation off. The ring requires `expectedDurationMs`, the
order of magnitude in ms the operation should take on a fast network (`100`,
`1_000`, `10_000`…), the lowest in doubt. Pass `aria-hidden` to a ring inside a
control that already announces it is busy.

```tsx
import { IndeterminateCircularProgress, IndeterminateLinearProgress } from "alouette";

<IndeterminateCircularProgress loading={isSyncing} expectedDurationMs={10_000} />

<Box className="relative overflow-hidden">
  <IndeterminateLinearProgress loading={isFetching} size="sm" />
</Box>;
```

A pending **action** needs neither: `ActionButton` already renders the ring
(alouette-actions).

## Loading placeholders

Content whose shape is known but whose data is not there yet (a first fetch)
renders `skeleton` blocks in its place, sized with `w-*` / `h-*` to the content they
stand in for. A bar is mute, so the region carries `role="status"` and an
`aria-label`.

```tsx
<View role="status" aria-label="Loading pull requests" className="gap-xs">
  <View className="skeleton h-[54px]" />
  <View className="skeleton h-[54px]" />
</View>
```

A placeholder sits where the content will: on the screen ground for rows that
are raised on their own, inside the `surface` for a card's lines. Once data has
been shown, a refetch keeps it instead of swapping back to skeletons.

## Refreshing content: LoadingOverlay

`LoadingOverlay` wraps content that is already there. While `loading`, it stays
in place, dimmed under a ring, and cannot be pressed, focused or read by assistive
tech; it is never unmounted, so its scroll and fields are kept. `label` says what
is loading and is announced once.

```tsx
import { LoadingOverlay } from "alouette";

<LoadingOverlay loading={isRefetching} label="Loading results">
  <ResultList results={results} />
</LoadingOverlay>;
```

- Nothing shows before `delayMs`, so a fast refetch changes nothing on screen, and
  once busy the region stays so for `minDurationMs`, so it never flickers. The
  defaults are `loadingOverlayTimingsMs`: set them for a reason, not by habit.
- The content is still usable during the delay: what must not run twice (a submit)
  guards itself, as `ActionButton` and `FormSubmitButton` do.
- Keep what triggers the refresh (a filter, a search field, a refresh button)
  outside, or it is inert too. A focus held inside comes back when the refresh
  ends.
- Wrap the region that refreshes, a card or a list, never the whole screen.
  `className` sizes it (`flex-1` around a list that scrolls).
- `expectedDurationMs` paces the ring, as on `IndeterminateCircularProgress`.

## Empty state

A list or a section that loaded and has nothing to show renders an `EmptyState`
where the content would have been, on the screen ground: an `icon`, a `title`, and
optional prose as `children` saying why it is empty or what would fill it. It is
not a `Message`: nothing went wrong. `level` sets the title's heading level.

```tsx
import { EmptyState } from "alouette";
import { ConfettiRegularIcon } from "alouette-icons/phosphor-icons/Confetti";

<EmptyState icon={<ConfettiRegularIcon />} title="Nothing to review">
  No pull request is waiting for you.
</EmptyState>;
```

A whole screen with a single purpose (sign-in, splash) is `ScreenCenterLayout`
(alouette-layout), not an `EmptyState`.

## Common Mistakes

### MEDIUM Reaching for variant="flat" outside a surface

Wrong:

```tsx
<View>
  <ErrorMessage variant="flat">Payment failed.</ErrorMessage>
</View>
```

Correct:

```tsx
<View>
  <ErrorMessage>Payment failed.</ErrorMessage>
</View>
```

`flat` is not "the quiet look": it is only for a banner nested in a raised surface.

### MEDIUM Hand-building a colored banner instead of Message

Wrong:

```tsx
<Box className="bg-yellow-100">
  <Text>Warning</Text>
</Box>
```

Correct:

```tsx
<WarningMessage>Warning</WarningMessage>
```

A manual banner follows neither the mode nor the accent.

### MEDIUM Using LinearProgress/CircularProgress for an unknown-duration wait

Wrong:

```tsx
<CircularProgress progress={0} /> {/* as a spinner */}
{isLoading && <CircularProgress progress={50} />}
```

Correct:

```tsx
<IndeterminateCircularProgress loading={isLoading} expectedDurationMs={1_000} />
```

A fixed value reads as a stalled operation. When the wait belongs to a button press,
use `ActionButton`.

### HIGH Replacing shown content with a spinner on a refetch

Wrong:

```tsx
if (isFetching)
  return <IndeterminateCircularProgress loading expectedDurationMs={1_000} />;
return <ResultList results={results} />;
```

Correct:

```tsx
<LoadingOverlay loading={isFetching} label="Loading results">
  <ResultList results={results} />
</LoadingOverlay>
```

Unmounting the list loses its scroll, its fields and the focus, and the page jumps
twice.

See also: alouette-animation/SKILL.md — render messages in PresenceList for
animated add/remove; alouette-data/SKILL.md — Badge, for an inline status pill
rather than a banner.
