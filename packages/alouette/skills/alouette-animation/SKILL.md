---
name: alouette-animation
description: >
  Animate alouette UI: transition utilities for a change of state, PresenceOne
  / PresenceList for content entering and leaving. Load when adding
  transitions or enter/exit animations, or handling prefers-reduced-motion.
sources:
  - packages/alouette/scripts/build-css.ts
  - packages/alouette/src/ui/actions/PressableBox.tsx
  - packages/alouette/src/ui/containers/Box.tsx
  - packages/alouette/src/ui/containers/Presence.tsx
  - packages/alouette/src/animationDurationsMs.ts
  - packages/alouette/src/ui/containers/Presence.stories.tsx
  - packages/alouette/src/core/ReducedMotionContext.ts
  - packages/alouette/src/core/AlouetteProvider.tsx
---

# alouette — Animation

Two mechanisms, on web and native, with no animation library in your code:

- **Transitions**: `transition-*` + `duration-*` + `ease-*` for a change of state.
- **Presence**: `PresenceOne` / `PresenceList` play keyframes on mount and unmount
  (`animate-slide-in/out`, `animate-collapse-in/out`, `animate-fade-in/out`).
  `animate-zoom-in/out` is for a glyph or a badge.

Overlays (`Popover`, `Menu`, `Select`, `Tooltip`, `Modal`) are already animated: never
wrap their content in a presence.

## Transitions (state changes)

They are already built into alouette's interactive components: use
`InteractiveBox`, `PressableBox`, `Button` or `IconButton`, never a raw
react-native `Pressable`. The press is a one-pixel drop: don't add a
`transition-transform` or an `active:scale-*` to it.

```tsx
import { InteractiveBox, Text } from "alouette";

<InteractiveBox onPress={open} className="bg-surface rounded-sm p-m">
  <Text>Animates on press / hover / focus</Text>
</InteractiveBox>;
```

For a custom transition, add `transition-*` utilities on an alouette component
that forwards `className`, with the named `duration-*` tokens (`fast`, `fade`,
`slide`, `progress`, `collapse`), which reduced motion turns off:

```tsx
<InteractiveBox className="transition-[background-color] duration-fast ease-standard hover:bg-lowered" />
```

Three easings, by what the motion does:

- `ease-standard`: a change of state on screen (hover, selection, a caret
  turning, a height).
- `ease-enter`: what arrives, decelerating into place.
- `ease-exit`: what leaves, accelerating away.

Never `ease-in` on a state change: nothing shows for the first third of it,
which reads as lag.

On native, a view that gains or loses an `animate-*` class after its first
render has its children remounted: an input inside loses the focus. Put
`will-change-animation` on it from the start. `PresenceOne` and `PresenceList`
already do.

## Presence: swap a single child

```tsx
import { PresenceOne, Box, Text, animationDurationsMs } from "alouette";

function Swap({ step }: { step: number }) {
  return (
    <Box className="relative h-24 w-64">
      <PresenceOne
        activeKey={step}
        exitDurationMs={animationDurationsMs.slide}
        enterClassName="animate-slide-in"
        exitClassName="animate-slide-out"
        className="absolute inset-0 flex-center bg-surface rounded-md"
      >
        <Box>
          <Text className="font-heading-bold text-2xl">Step {step}</Text>
        </Box>
      </PresenceOne>
    </Box>
  );
}
```

## Core Patterns

### Animated list (add / remove)

Each child must have a stable `key`. Adding a key animates that item in; removing
one animates only that item out before unmounting.

```tsx
import { Box, InfoMessage, PresenceList, animationDurationsMs } from "alouette";

<Box className="surface">
  <PresenceList
    exitDurationMs={animationDurationsMs.collapse}
    enterClassName="animate-collapse-in"
    exitClassName="animate-collapse-out"
    className="overflow-hidden pb-xs"
  >
    {items.map((item) => (
      <InfoMessage
        key={item.id}
        variant="flat"
        onDismiss={() => remove(item.id)}
        dismissIconAriaLabel="Dismiss"
      >
        {item.label}
      </InfoMessage>
    ))}
  </PresenceList>
</Box>;
```

`collapse-*` animates the height, so the wrapper needs `overflow-hidden`, which cuts
the shadow of a raised child. Here the messages are `flat`, as in any card. Raised
ones, on the ground of the screen, each go in a `<View className="p-sm">` (which takes
the `key`): the room of their shadow.

`PresenceOne` puts the animation classes on its child, so the child must forward
`className`; `PresenceList` wraps each child in its own `View`.

### Reduced motion

Every alouette motion token goes to zero when the user asks the OS to reduce motion.
Nothing to wire inside `AlouetteProvider`.

Motion you drive from JS reads `useReducedMotion()`:

```tsx
import { useReducedMotion } from "alouette";
import { ReduceMotion, withTiming } from "react-native-reanimated";

const reducedMotion = useReducedMotion();
offset.value = withTiming(target, {
  reduceMotion: reducedMotion ? ReduceMotion.Always : ReduceMotion.Never,
});
```

Pass it explicitly rather than relying on Reanimated's `ReduceMotion.System`,
which is read once at launch.

## Common Mistakes

### HIGH Hand-rolling transitions on a raw Pressable

Wrong:

```tsx
import { Pressable } from "react-native";
<Pressable className="transition-[transform] duration-200 active:scale-[0.975]">
  {children}
</Pressable>;
```

Correct:

```tsx
import { InteractiveBox } from "alouette";
<InteractiveBox onPress={open}>{children}</InteractiveBox>;
```

A bare `Pressable` also misses the disabled and focus handling.

### HIGH Hardcoding exitDurationMs instead of animationDurationsMs

Wrong:

```tsx
<PresenceOne activeKey={id} exitDurationMs={600}
  enterClassName="animate-slide-in" exitClassName="animate-slide-out">
```

Correct:

```tsx
import { animationDurationsMs } from "alouette";
<PresenceOne activeKey={id} exitDurationMs={animationDurationsMs.slide}
  enterClassName="animate-slide-in" exitClassName="animate-slide-out">
```

The unmount timer must equal the keyframe's duration, or the exit is cut short.

### HIGH Gating motion with motion-reduce: / motion-safe: or a raw duration

Wrong:

```tsx
<Box className="transition-transform duration-[250ms] motion-reduce:transition-none" />
```

Correct:

```tsx
<Box className="transition-transform duration-fast" />
```

The named tokens already stop under reduced motion; an arbitrary `duration-[…]`
does not.

### HIGH PresenceList children without stable keys

Wrong:

```tsx
{
  items.map((it, i) => <InfoMessage key={i}>{it}</InfoMessage>);
}
```

Correct:

```tsx
{
  items.map((it) => <InfoMessage key={it.id}>{it.label}</InfoMessage>);
}
```

Index keys make removed items jump or skip their exit animation.

### MEDIUM PresenceOne child that doesn't forward className

Wrong:

```tsx
<PresenceOne activeKey={id} exitDurationMs={animationDurationsMs.slide}>
  <>{content}</>
</PresenceOne>
```

Correct:

```tsx
<PresenceOne
  activeKey={id}
  exitDurationMs={animationDurationsMs.slide}
  enterClassName="animate-slide-in"
  exitClassName="animate-slide-out"
>
  <Box>{content}</Box>
</PresenceOne>
```

A Fragment, or a component that drops `className`, gets no animation.

### HIGH Expecting animations to run on native without reanimated

Wrong: relying on the CSS animation while react-native-reanimated (and the
`react-native-worklets/plugin` babel plugin) are not installed.

Correct: install `react-native-reanimated` and add the worklets babel plugin, so
NativeWind can run CSS transitions/animations on device.

Without it, animations silently no-op on iOS/Android while still working on web.

See also: alouette-live-lists/SKILL.md for a list fed in real time whose rows
must not move under a click (held order, arrival highlight, move animation).
