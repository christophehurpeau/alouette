# ToggleButton — a button that stays pressed

`ToggleButton` keeps its state between presses: a reaction with its count, a
favorite star, a pin. It acts on the item it sits on, and its glyph tells the
state: give it an `activeIcon` (the fill twin), or the pressed state is told by
color alone. Never a `Button` switching `variant` or `accent` on its own state,
which announces nothing.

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
component.

With no glyph of its own, a text naming what is on or off ("Show archived",
"Unread only") is a `CheckboxButton`, which draws a box. It is compared with
`Switch`, `Checkbox` and the groups under "On or off" in
alouette-inputs/SKILL.md. A filter that opens a list of values is a
`FilterMenuChip` (alouette-menus).
