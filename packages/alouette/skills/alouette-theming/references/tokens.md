# alouette — Token Catalog

Base tokens cascade from the nearest theme scope (mode + optional accent).
Always reference them by className (`bg-surface`, `text-accent`) — that is the
only public form; alouette exports no hook to read a token value in JS.

## Color tokens

Reference as `bg-*`, `text-*`, `border-*`, `outline-*`.

### Surfaces & backgrounds

| Token              | className examples    |
| ------------------ | --------------------- |
| `surface`          | `bg-surface`          |
| `lowered`          | `bg-lowered`          |
| `emphasis`         | `bg-emphasis`         |
| `highlight`        | `bg-highlight`        |
| `highlight-accent` | `bg-highlight-accent` |
| `translucent`      | `bg-translucent`      |
| `screen`           | `bg-screen`           |

### Text / foreground

| Token             | className              | Use                            |
| ----------------- | ---------------------- | ------------------------------ |
| `sharp`           | `text-sharp`           | Default body text              |
| `muted`           | `text-muted`           | Secondary text                 |
| `accent`          | `text-accent`          | Accented text (current accent) |
| `accent-muted`    | `text-accent-muted`    | Muted accented text            |
| `on-accent`       | `text-on-accent`       | Text on an accent background   |
| `on-accent-muted` | `text-on-accent-muted` | Muted text on accent           |
| `on-emphasis`     | `text-on-emphasis`     | Text on an `emphasis` element  |
| `on-tonal`        | `text-on-tonal`        | Ink of a `tonal` pressable     |
| `disabled-sharp`  | `text-disabled-sharp`  | Disabled, on filled            |
| `disabled-muted`  | `text-disabled-muted`  | Disabled, on outline           |

### Borders & gradients

| Token                    | className                    |
| ------------------------ | ---------------------------- |
| `border-sharp`           | `border-border-sharp`        |
| `border-muted`           | `border-border-muted`        |
| `screen-gradient-start`  | `from-screen-gradient-start` |
| `screen-gradient-middle` | `via-screen-gradient-middle` |
| `screen-gradient-end`    | `to-screen-gradient-end`     |

### Marks

The fill of a small shape without text: a dot, a bar, a part of a total. How to assign them:
[Color a dot, a bar, a part](../SKILL.md#color-a-dot-a-bar-a-part-the-marks).

| Token                                                                   | className examples                 | Use                                         |
| ----------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------- |
| `mark`                                                                  | `bg-mark`                          | The mark of the accent around it            |
| `mark-brand`, `mark-brand-opposed`, `mark-brand-near`, `mark-brand-far` | `bg-mark-brand`, `fill-mark-brand` | Categories and series, in that order        |
| `mark-neutral`                                                          | `bg-mark-neutral`                  | The rest added up, or no state, never alone |
| `mark-success`, `mark-warning`, `mark-danger`, `mark-info`              | `bg-mark-danger`                   | States                                      |

### Interactive tokens

The `interactive-*` families belong to the state variants of `Button`,
`IconButton`, `PressableBox` and the inputs: compose those components rather than
applying the tokens. Custom content of a default (`tonal`) pressable takes
`text-on-tonal`, of a `filled` one `text-on-accent`; `text-muted` is readable on a
neutral `tonal` ground only.

## Spacing scale

Use as `p-*`, `px-*`, `py-*`, `m-*`, `gap-*`, etc. (`--spacing-*`).

`xxs` · `xs` · `s` · `m` · `l` · `xl` · `xxl` · `3xl` · `4xl`

`sm`, `md` and `lg` are aliases of `s` (12px), `m` (16px) and `l` (24px); the single-letter
spelling is the one used across the library.

Example: `className="p-m gap-xs"` (not `p-4 gap-2`).

## Radius scale

Use as `rounded-*` (`--radius-*`): `xs` · `sm` · `md` · `lg`.

## Shadow / elevation

Use as `shadow-*`: `s` · `m` · `l` · `lowered`.

## Theme names (ScopedTheme)

`ScopedTheme theme={...}` accepts `"light"`, `"dark"`, `"system"` (the mode of the
OS), or `"{mode}_{accent}"` (e.g. `"light_brand"`, `"dark_brand-opposed"`,
`"system_info"`). Prefer the `accent` prop or
`AccentScope` over composing theme names by hand.
