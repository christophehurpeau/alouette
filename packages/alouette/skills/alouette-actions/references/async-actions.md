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
`expectedDurationMs` (`100`, `1000`, `10000`, default 1000) paces the spinner's
creep to the order of magnitude the operation should take; `ActionButton`
forwards it.

```tsx
import { Button, type ButtonState } from "alouette";

<Button text="Save" state={submitState} onPress={save} />;
// submitState: ButtonState | undefined = "loading" | "success" | "failed"
```

Source: packages/alouette/src/ui/actions/Button.tsx
