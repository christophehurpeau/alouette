# Async actions — ActionButton's lifecycle and Button's `state`

`ActionButton` runs the promise its `onPress` returns and derives the button
`state` from it; `Button`'s `state` is the same overlay driven by hand, for a
state that lives elsewhere.

## Any other pressable: `Action` and `useAction`

`ActionButton` and `ActionSplitButton` are `Action` around a `Button` and a
`SplitButton`. For another pressable (an `IconButton`, a `TooltipIconButton`, an
app's own), `Action` runs the promise and hands the pressable one `action`
prop, never a spread:

```tsx
import { Action, IconButton } from "alouette";

<Action
  expectedDurationMs={1_000}
  errorToMessage={toMessage}
  onPress={() => rerequestReview(login)}
  render={(action) => (
    <IconButton
      action={action}
      icon={<ArrowClockwiseRegularIcon />}
      aria-label="Re-request a review"
    />
  )}
/>;
```

`Action` renders the rejection under the pressable, which is too narrow under an
icon button at the end of a row. There, call `useAction` and place an
`ActionErrorMessage` under the whole row:

```tsx
import { ActionErrorMessage, IconButton, useAction } from "alouette";

const rerequest = useAction(() => rerequestReview(login), {
  expectedDurationMs: 1_000,
});

<View>
  <View className="flex-row items-center gap-xs">
    <Text className="flex-1">{login}</Text>
    <IconButton
      action={rerequest}
      icon={<ArrowClockwiseRegularIcon />}
      aria-label="Re-request a review"
    />
  </View>
  <ActionErrorMessage action={rerequest} errorToMessage={toMessage} />
</View>;
```

`action` replaces `onPress`, `state` and `expectedDurationMs`: pass one or the
others, never both (a development warning says so). `Button`, `IconButton`,
`TooltipIconButton`, `SplitButton`, `MenuItem` and `PressableListItem` take
it; a `SplitButton`'s action receives the selected value, so its `Action` is
`Action<string>`. `IconButton` also takes `state` and `expectedDurationMs` by
hand, as `Button` does: the spinner, then the success or failure icon, take the
place of the glyph, or of a `Button`'s label and icon, the button keeping its
width and its accessible name.

A `PressableListItem` shows the state in its caret's place. A `MenuItem` shows it
in its icon's place (at the end of a row without one) and keeps the menu open
until the promise resolves; a failure leaves it open. Its
`ActionErrorMessage` goes under the menu's trigger, never inside the menu, which
holds menu items only:

```tsx
const archive = useAction(() => archiveDraft(id), {
  expectedDurationMs: 1_000,
});

<View>
  <Menu
    label="Draft actions"
    render={(trigger) => <Button {...trigger} text="Draft" />}
  >
    <MenuItem action={archive} label="Archive" icon={<ArchiveRegularIcon />} />
  </Menu>
  <ActionErrorMessage action={archive} errorToMessage={toMessage} />
</View>;
```

Source: packages/alouette/src/ui/actions/Action.tsx; ui/actions/useAction.ts; ui/actions/ActionErrorMessage.tsx; ui/actions/IconButton.tsx; ui/actions/MenuItem.tsx; ui/actions/PressableListItem.tsx

## An answer that is not a success

A promise that resolves is a success, a rejection a failure. When the call
resolves with its refusals (`{ status: "invalid", error }`), the `outcomeOf` of
`ActionButton`, `Action` and `useAction` reads the outcome from the answer:
`"success"`, `"failed"`, or `"neutral"` for an answer that is neither (a conflict
the user has to resolve), which shows no icon. A menu item closes its menu on a
success only.

`"neutral"` also fits an action whose result shows by itself: the rows a "Load
more" adds say it worked, and a success icon would cover the label for a few
seconds. The button takes the next press as soon as the promise resolves, and a
rejection still shows:

```tsx
<ActionButton
  accent="neutral"
  text="Load more"
  expectedDurationMs={100}
  outcomeOf={() => "neutral"}
  onPress={() => fetchNextPage()}
  errorToMessage={toMessage}
/>
```

A refusal needs `useAction`, whose `reset()` clears it:

```tsx
const [refusal, setRefusal] = useState<string | null>(null);
const save = useAction(
  async () => {
    const result = await saveName(name);
    setRefusal(result.status === "invalid" ? result.error : null);
    return result;
  },
  {
    expectedDurationMs: 100,
    outcomeOf: ({ status }) => (status === "invalid" ? "failed" : "success"),
  },
);

<InputText
  aria-label="Name"
  value={name}
  onChangeText={(next) => {
    setName(next);
    setRefusal(null);
    save.reset();
  }}
/>
<Button action={save} text="Save" />
{refusal === null ? null : <ErrorMessage>{refusal}</ErrorMessage>}
<ActionErrorMessage action={save} errorToMessage={toMessage} />
```

A refusal has no `error`, so `ActionErrorMessage` shows rejections only: render
the refusal from the answer. `reset()` clears the state and the error at once,
when the user changes what they were about; it does nothing while the promise is
pending. Throwing the refusal instead logs it as an unexpected error.

Source: packages/alouette/src/ui/actions/usePressAsync.ts; ui/actions/useAction.ts

## The pending state

The spinner appears one tick after the press, so a promise that settles before
then (synchronous work wrapped in a promise, a validation that fails at once)
goes straight to its terminal icon without flashing a spinner. A second press
while the promise is pending is ignored. A test asserting the loading state
holds the promise pending until it has checked it.

No pressable is `disabled` while it shows a state: react-native-web would set
the native attribute on the `<button>`, which drops the keyboard focus to the
page. A `Button` or an `IconButton` whose `state` is `loading`, or has been
`success` for less than half a second, is `PressableBox`'s `pending` instead
(the disabled look, presses ignored, still focusable), with `aria-busy` while
loading, so a keyboard press leaves the focus on the button, and the rows keep
it too. That half second keeps a double press on a quick action from running it
twice; past it the button is `settled`, the same look under the success icon,
and a press runs the action again (what was edited meanwhile is saved). A failure
keeps the button's accent and its live ground under a red warning icon,
whatever the accent (on a small ground of its own over a `filled` button), and the
button takes the next press at once — a retry is never ignored. A custom
pressable running a promise passes `pending` and `settled` the same way; a test
asserts `aria-busy` and `toHaveFocus()`, never `toBeDisabled()`.

Source: packages/alouette/src/ui/actions/usePressAsync.ts; ui/actions/PressableBox.tsx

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

Reach for the `state` prop of `Button` or `IconButton` directly only when no `action` fits
(state driven externally, e.g. by a form or store). `state` drives a transient
overlay: `"loading"` shows an indeterminate spinner,
`"success"` a check, `"failed"` a warning icon (the spinner closes into a full
ring, which the icon then replaces, zooming in; one set from the mount shows still). Presses are ignored while `"loading"` and
while `"success"` shows; `"failed"` takes the next press, a retry.
Pass `expectedDurationMs` with it whenever `state` can be `"loading"`: optional
on `Button`, `IconButton` and `SplitButton` (the spinner is otherwise paced for 100 ms, the
lowest order of magnitude), required on `ActionButton`, `ActionSplitButton`,
`FormSubmitButton` and an `AlertDialog` confirm.

## Choosing `expectedDurationMs`

It is the order of magnitude, in ms, of what the button waits for — `100`,
`1_000`, `10_000`, `60_000`, any value. It comes from what the backend does for
that call (a row update, a recomputation, a third-party API, a job), never from
the action's name: one "Save" writes a row in 100 ms, another recomputes a
portfolio for 10 s. In doubt, choose the lowest.

The value assumes a fast network: a slower connection only makes the ring
crawl longer. Adapt it only from a measurement taken at run time (the duration
of the previous calls on this client, a connection-quality signal), never by
padding the constant for slow networks.

The spinner's fill creeps toward two thirds of the ring and gets there around
that time, then the segment crawls around the track until the promise settles,
and only then closes. Too low a value makes a slow action crawl early, which
still reads as work going on; too high a value makes a quick action creep so
slowly the button looks unresponsive. Neither misleads about completion, but
the first one is the cheaper mistake, hence the lowest when unsure.

### MEDIUM A value picked from the action's name

Wrong:

```tsx
// "a save takes about a second"
<ActionButton expectedDurationMs={1_000} text="Save" onPress={saveName} errorToMessage={toMessage} />
<ActionButton expectedDurationMs={1_000} text="Save" onPress={saveAndRecompute} errorToMessage={toMessage} />
```

Correct:

```tsx
<ActionButton expectedDurationMs={100} text="Save" onPress={saveName} errorToMessage={toMessage} />
<ActionButton expectedDurationMs={10_000} text="Save" onPress={saveAndRecompute} errorToMessage={toMessage} />
```

The same label covers operations orders of magnitude apart. Read the duration
from the backend call on a fast network (its usual response time, its logs),
and take the lower order of magnitude when it is unknown.

Source: packages/alouette/src/ui/feedback/CircularProgress.tsx; ui/actions/ActionButton.tsx

```tsx
import { Button, type ButtonState } from "alouette";

<Button text="Save" state={submitState} onPress={save} />;
// submitState: ButtonState | undefined = "loading" | "success" | "failed"
```

Source: packages/alouette/src/ui/actions/Button.tsx
