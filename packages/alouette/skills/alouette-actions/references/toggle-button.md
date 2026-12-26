# ToggleButton — a button that stays pressed

`ToggleButton` keeps its state between presses: a reaction with its count, a
favorite star, an on/off chip. Never a `Button` switching `variant` or `accent`
on its own state — it gains a ground and a shadow when pressed and announces
nothing. The toggle wears `tonal` in every state, neutral released and
accented pressed, and a pressed toggle keeps its `activeIcon` (the fill twin)
so the state is not told by color alone. Web announces it with
`aria-pressed`, native as a `togglebutton` with the `checked` state.

```tsx
import { ToggleButton } from "alouette";
import {
  StarFillIcon,
  StarRegularIcon,
} from "alouette-icons/phosphor-icons/Star";

<ToggleButton
  text="Favorite"
  icon={<StarRegularIcon />}
  activeIcon={<StarFillIcon />}
  pressed={favorite}
  onPressedChange={setFavorite}
/>;

{
  /* an emoji is no label: name the toggle with its count */
}
<ToggleButton size="sm" text="❤️" count={4} aria-label="Like, 4" />;
```

`pressed` / `defaultPressed` / `onPressedChange`, `accent` (the pressed one),
`size` and `disabledReason` as on `Button`. Toggles are independent, so a row
of them is a `<View className="flex-row flex-wrap gap-xs">`, never a group
component. A choice between options is a `RadioButtonGroup` or a
`CheckboxGroup` (alouette-inputs), and a filter that opens a list of values is
a `FilterMenuChip` (alouette-menus).
