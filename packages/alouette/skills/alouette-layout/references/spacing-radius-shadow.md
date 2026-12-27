# alouette — Spacing, Radius & Shadow Scale

Use these alouette tokens instead of the default Tailwind numeric scale, so
layout stays on the design-system rhythm.

## Spacing

Applies to `p-*`, `px-*`, `py-*`, `pt-*`/`pb-*`/`pl-*`/`pr-*`, `m-*`, `gap-*`,
`gap-x-*`, `gap-y-*`. Token names (smallest → largest):

`xxs` · `xs` · `sm` · `m` · `l` · `xl` · `xxl` · `3xl` · `4xl`

```tsx
<View className="gap-xs p-m" />
<View className="flex-row gap-l px-xl" />
```

Write the single-letter middle steps (`m` 16px, `l` 24px); `md` and `lg` are aliases
of those two. In the radius scale, `md` and `lg` are the real names.

## Radius

Applies to `rounded-*`:

`xs` · `sm` · `md` · `lg`

```tsx
<Box className="rounded-md" />
<Box className="surface surface-sm" />   {/* a surface: padding + radius as one class */}
```

Surface sizes pair the two scales: `surface-xxs` (`p-xs rounded-xs`) ·
`surface-xs` (`p-sm rounded-xs`) · `surface-sm` (`p-m rounded-sm`) ·
`surface-md` (`p-xl rounded-sm`) · `surface-lg` (`p-xxl rounded-md`).

## Shadow / elevation

Applies to `shadow-*`:

`s` · `m` · `l` · `lowered`

```tsx
<Box className="surface shadow-m" />
<Box className="shadow-l" />
```

Write the `lowered` utility (`bg-lowered shadow-lowered`) rather than the inset
shadow alone. Never hardcode a shadow color in an arbitrary `shadow-[…]` value: it
would stay light-mode on a dark ground.

## Quick mapping from raw Tailwind

| Don't write  | Write                        |
| ------------ | ---------------------------- |
| `p-4`        | `p-m`                        |
| `gap-2`      | `gap-xs`                     |
| `rounded-lg` | `rounded-sm` or `rounded-md` |
| `shadow-md`  | `shadow-m`                   |
