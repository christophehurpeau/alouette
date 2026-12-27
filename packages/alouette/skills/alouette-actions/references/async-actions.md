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
others, never both. `Button`, `IconButton`, `TooltipIconButton`, `SplitButton`,
`MenuItem` and `PressableListItem` take it; a `SplitButton`'s action receives the
selected value, so its `Action` is `Action<string>`.

A `MenuItem` keeps the menu open until the promise resolves; a failure leaves it
open. Its `ActionErrorMessage` goes under the menu's trigger, never inside the
menu, which holds menu items only:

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

## The pending state

A second press while the promise is pending, or right after its success, is ignored,
so a double press runs the action once; a failure takes the next press at once, as a
retry. The button stays focusable meanwhile, so a test asserts `aria-busy`, never
`toBeDisabled()`. A custom `PressableBox` running a promise passes `pending`, then
`settled` while its success shows, instead of `disabled`.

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

## Manual loading state

Set the `state` prop (`"loading" | "success" | "failed"`) of `Button` or
`IconButton` only when no `action` fits: a state driven by a form or a store.
Pass `expectedDurationMs` with it whenever it can be `"loading"`.

```tsx
import { Button, type ButtonState } from "alouette";

<Button
  text="Save"
  state={submitState} // ButtonState | undefined
  expectedDurationMs={1_000}
  onPress={save}
/>;
```

## Choosing `expectedDurationMs`

The order of magnitude, in ms, of what the button waits for: `100`, `1_000`,
`10_000`, `60_000`, any value. It comes from what the backend does for that call
(a row update, a recomputation, a third-party API, a job), on a fast network. In
doubt, choose the lowest: too high a value makes the button look unresponsive.
Never pad it for slow networks; adapt it only from durations measured at run
time.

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
