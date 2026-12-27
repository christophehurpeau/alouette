# InputCode — a fixed-length one-time code

```tsx
import { InputCode } from "alouette";

<InputCode aria-label="Verification code" onComplete={verify} />;
```

- `length` defaults to 6; `mode` is `"numeric"` or `"alphanumeric"` (uppercased).
  Anything else typed or pasted is dropped: never set `maxLength`, it would cut
  `"123 456"` before its space is removed.
- `onComplete(code)` fires each time the last cell is filled; `onValueChange` on
  every change.
- It renders no label: give it `aria-label` or `aria-labelledby`.

## In a form

The same wiring as `InputText`, with `onValueChange` in place of
`onChangeText`:

```tsx
<FormField
  control={control}
  name="code"
  label="Verification code"
  required="Enter the 6-digit code."
  validate={(code) =>
    code.length === 6 ? undefined : "The code has 6 digits."
  }
  render={({ field, labelId, describedBy, invalid, required }) => (
    <InputCode
      ref={field.ref}
      value={field.value}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-required={required}
      invalid={invalid}
    />
  )}
/>
```

## Common Mistakes

### HIGH A row of InputTexts for a code

Wrong:

```tsx
{
  digits.map((d, i) => (
    <InputText
      key={i}
      ref={refs[i]}
      maxLength={1}
      value={d}
      onChangeText={(v) => {
        setDigit(i, v);
        refs[i + 1]?.current?.focus();
      }}
      onKeyPress={(e) => {
        if (e.nativeEvent.key === "Backspace" && !d)
          refs[i - 1]?.current?.focus();
      }}
    />
  ));
}
```

Correct:

```tsx
<InputCode aria-label="Verification code" onComplete={verify} />
```

Six fields break paste, the SMS autofill, Backspace and the screen reader.

### MEDIUM Reading the code from onValueChange to detect completion

Wrong:

```tsx
<InputCode
  onValueChange={(code) => {
    if (code.length === 6) verify(code);
  }}
/>
```

Correct:

```tsx
<InputCode onComplete={verify} />
```

`onComplete` does not fire on a controlled `value` set from outside (a form reset).
