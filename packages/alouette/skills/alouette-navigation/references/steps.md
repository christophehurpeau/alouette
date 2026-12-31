# Steps: where the user is in a sequence

`value` names the current step: the ones before it are completed, the ones after it
upcoming. Pass the `Step`s as direct children, in order.

## Letting the user go back

With `onValueChange`, each step is a button, except the `disabled` ones. Disable what
the user cannot reach yet:

```tsx
import { Step, Steps } from "alouette";

<Steps value={step} onValueChange={setStep}>
  <Step value="cart" title="Cart" />
  <Step value="shipping" title="Shipping" disabled={!cartDone} />
  <Step value="payment" title="Payment" disabled={!shippingDone} />
</Steps>;
```

Once back on `cart`, the steps after it are upcoming again. When they are already
filled in, say so:

```tsx
<Step
  value="shipping"
  title="Shipping"
  status={shippingDone ? "completed" : undefined}
  disabled={!cartDone}
/>
```

## A step in error, and the end

`status="error"` marks a step that failed its validation, the current one included.
Say what is wrong in the `description`. The error of a field stays on the field
(alouette-forms/SKILL.md).

```tsx
<Step
  value="payment"
  title="Payment"
  status={declined ? "error" : undefined}
  description={declined ? "The card was declined" : undefined}
/>
```

Nothing follows the last step, so give it `status="completed"` once everything is
done.

## Horizontal or vertical

The horizontal row (the default) keeps its markers alone on a narrow screen, with
"Step 2 of 4" and the current title under them. It follows the width of the screen,
not of its container: in a side column or a narrow card, or with more than eight
steps, use `orientation="vertical"`, which always shows every title and
`description`.

## Translating

The defaults are in English. `statusLabel` is what a screen reader hears after a
title:

```tsx
<Steps
  aria-label={t("checkout.progress")}
  positionLabel={(position, total) => t("steps.position", { position, total })}
  statusLabel={(status) => t(`steps.${status}`)} // completed, current, error, upcoming
  value={step}
>
  …
</Steps>
```
