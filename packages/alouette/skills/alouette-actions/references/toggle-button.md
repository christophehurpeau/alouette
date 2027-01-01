# ToggleButton — a button that stays pressed

`ToggleButton` keeps its state between presses: a reaction with its count, a
favorite star. Never a `Button` switching `variant` or `accent`
on its own state, which announces nothing. Give it an `activeIcon` (the fill
twin), so the pressed state is not told by color alone.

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
component. The glyph tells the state of a toggle: when a text names what is on
or off ("Show archived"), it is a `CheckboxButton`, which draws a box. A choice between options is a `RadioButtonGroup` or a
`CheckboxGroup` (all three in alouette-inputs), and a filter that opens a list
of values is a `FilterMenuChip` (alouette-menus).
