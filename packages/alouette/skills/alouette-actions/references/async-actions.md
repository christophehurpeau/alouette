# Async actions — ActionButton's lifecycle and Button's `state`

`ActionButton` runs the promise its `onPress` returns and derives the button
`state` from it; `Button`'s `state` is the same overlay driven by hand, for a
state that lives elsewhere.

## The pending state

The spinner appears one tick after the press, so a promise that settles before
then (synchronous work wrapped in a promise, a validation that fails at once)
goes straight to its terminal icon without flashing a spinner. A second press
while the promise is pending is ignored. A test asserting the loading state
holds the promise pending until it has checked it.

Source: packages/alouette/src/ui/actions/usePressAsync.ts

## The failure message inside a raised surface

The failure message is a raised `ErrorMessage`. When the button already sits
inside a raised surface (a `surface` card, a modal panel), pass
`errorMessageVariant="flat"` so the message doesn't read as a card on a card:

```tsx
<Box className="surface">
  <ActionButton
    expectedDurationMs={1_000}
    text="Delete"
    errorMessageVariant="flat"
    onPress={remove}
    errorToMessage={toMessage}
  />
</Box>
```

Leave it unset everywhere else — see alouette-feedback for when `flat` is
warranted.

Source: packages/alouette/src/ui/actions/ActionButton.tsx

## Manual loading state

Reach for `Button`'s `state` prop directly only when `ActionButton` doesn't fit
(state driven externally, e.g. by a form or store). `state` drives a transient
overlay and disables the button: `"loading"` shows an indeterminate spinner,
`"success"` a check, `"failed"` a warning icon (the spinner closes into a full
ring and fades out before the terminal icon). Any non-`undefined` `state` disables presses.
Pass `expectedDurationMs` with it whenever `state` can be `"loading"`: optional
on `Button` and `SplitButton` (the spinner is otherwise paced for about a
second), required on `ActionButton`, `FormSubmitButton` and an `AlertDialog`
confirm.

## Choosing `expectedDurationMs`

It is the order of magnitude, in ms, of what the button waits for — any value,
not a scale of three: `100` for a toggle, `1_000` for a save, `10_000` for an
export, `60_000` for a clone or a build. The spinner's fill creeps toward two
thirds of the ring and gets there around that time, then the segment crawls
around the track until the promise settles, and only then closes. Too short a
value makes a slow action crawl early, too long a value makes a quick one creep
slowly; neither misleads about completion.

### MEDIUM One value pasted on every action

Wrong:

```tsx
<ActionButton expectedDurationMs={1_000} text="Clone" onPress={clone} errorToMessage={toMessage} />
<ActionButton expectedDurationMs={1_000} text="Star" onPress={star} errorToMessage={toMessage} />
```

Correct:

```tsx
<ActionButton expectedDurationMs={60_000} text="Clone" onPress={clone} errorToMessage={toMessage} />
<ActionButton expectedDurationMs={100} text="Star" onPress={star} errorToMessage={toMessage} />
```

The value is what the user waits for, so it comes from the operation, never
from the previous call site.

Source: packages/alouette/src/ui/feedback/CircularProgress.tsx; ui/actions/ActionButton.tsx

```tsx
import { Button, type ButtonState } from "alouette";

<Button text="Save" state={submitState} onPress={save} />;
// submitState: ButtonState | undefined = "loading" | "success" | "failed"
```

Source: packages/alouette/src/ui/actions/Button.tsx
