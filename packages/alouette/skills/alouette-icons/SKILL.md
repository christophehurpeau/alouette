---
name: alouette-icons
description: >
  Use Phosphor icons with alouette: which module to import a glyph from, the
  Icon component, sizing, tinting, and the duotone swap on interaction. Load
  when adding icons to alouette UI.
sources:
  - packages/alouette/src/ui/primitives/Icon.tsx
  - packages/alouette/src/ui/primitives/InteractiveIcon.tsx
  - packages/alouette/src/ui/actions/Button.stories.tsx
  - CLAUDE.md
---

This skill builds on alouette-theming. Read it first for color tokens.

# alouette + alouette-icons

Phosphor icons, one module per glyph. Render an icon through alouette's `Icon`, or
pass the element to a component's `icon` prop.

## Setup

```tsx
import { Icon } from "alouette";
import { HeartRegularIcon } from "alouette-icons/phosphor-icons/Heart";

<Icon icon={<HeartRegularIcon />} size={24} className="text-accent" />;
```

## Core Patterns

### Icons inside alouette components

`Button`, `IconButton` and `Message` take an `icon` element directly — they size
and tint it for you.

```tsx
import { Button, IconButton } from "alouette";
import { ArrowLeftRegularIcon } from "alouette-icons/phosphor-icons/ArrowLeft";
import { XRegularIcon } from "alouette-icons/phosphor-icons/X";

<Button text="Back" icon={<ArrowLeftRegularIcon />} />
<IconButton icon={<XRegularIcon />} aria-label="Close" onPress={close} />
```

### Duotone on interaction

`activeIcon`, normally the duotone twin of `icon`, replaces it while the control is
hovered, focused or pressed, and for as long as it is selected. Available on
`Button`, `IconButton`, `MenuItem`, `NavBarItem`, `Tab` and `RadioButton`; the last
three also take `activeAccent`, which tints it.

```tsx
import {
  HouseDuotoneIcon,
  HouseRegularIcon,
} from "alouette-icons/phosphor-icons/House";

<NavBarItem
  href="/home"
  label="Home"
  icon={<HouseRegularIcon />}
  activeIcon={<HouseDuotoneIcon />}
/>;
```

For a pressable you build yourself out of `PressableBox`, `InteractiveIcon` does the
same swap.

### Tinting

Tint follows the current accent when you use `text-accent`:

```tsx
<Icon icon={<HeartRegularIcon />} className="text-muted" />
<Box accent="danger">
  <Icon icon={<HeartRegularIcon />} className="text-accent" />
</Box>
```

## Common Mistakes

### MEDIUM Barrel-importing the icon set

Wrong:

```tsx
import { ArrowLeftRegularIcon } from "alouette-icons";
```

Correct:

```tsx
import { ArrowLeftRegularIcon } from "alouette-icons/phosphor-icons/ArrowLeft";
```

A barrel import pulls in the entire set.

### MEDIUM Tinting an icon with a color prop

Wrong:

```tsx
<Icon icon={<InfoRegularIcon />} color="#888" />
```

Correct:

```tsx
<Icon icon={<InfoRegularIcon />} className="text-muted" />
```

A raw `color` breaks mode and accent adaptation.

### MEDIUM Sizing an icon with width/height classes

Wrong:

```tsx
<Icon icon={<InfoRegularIcon />} className="w-6 h-6" />
```

Correct:

```tsx
<Icon icon={<InfoRegularIcon />} size={24} />
```

### MEDIUM Swapping the icon weight with local hover state

Wrong:

```tsx
const [hovered, setHovered] = useState(false);

<Button
  icon={hovered ? <HouseDuotoneIcon /> : <HouseRegularIcon />}
  onHoverIn={() => setHovered(true)}
  onHoverOut={() => setHovered(false)}
  text="Home"
/>;
```

Correct:

```tsx
<Button
  icon={<HouseRegularIcon />}
  activeIcon={<HouseDuotoneIcon />}
  text="Home"
/>
```

A JS hover state leaves out focus and press.
