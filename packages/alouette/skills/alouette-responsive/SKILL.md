---
name: alouette-responsive
description: >
  Build adaptive layouts: responsive classes at alouette's own breakpoint
  widths (sm 480, md 768, lg 1024, xl 1280), and SwitchBreakpoints for a
  different component tree per size. Load when a layout changes with the
  screen size.
sources:
  - packages/alouette/src/windowSize/SwitchBreakpoints.tsx
  - packages/alouette/src/windowSize/useCurrentBreakpointName.ts
  - packages/alouette/src/config/Breakpoints.ts
---

# alouette — Responsive design

Use Tailwind responsive variant classes: they work on web and native. alouette
customizes the widths: **`sm` 480 · `md` 768 · `lg` 1024 · `xl` 1280**.

## Core Patterns

### Responsive utility classes (preferred)

```tsx
<View className="p-m lg:p-xl" />
<Text className="text-base md:text-lg" />
<View className="flex-col md:flex-row" />
```

### Switch whole subtrees when classes aren't enough

When a breakpoint needs different components (not just different classes), use
`SwitchBreakpoints`. `UsingDisplayNone` keeps every slot mounted and toggles
visibility (SSR-friendly on web); `UsingNull` mounts only the matching slot — use
it to keep heavy off-screen variants unmounted. The `base` slot is required.

```tsx
import { SwitchBreakpointsUsingNull } from "alouette";

<SwitchBreakpointsUsingNull base={<MobileNav />} large={<DesktopSidebar />} />;
```

### Read the current breakpoint in JS

```tsx
import { useCurrentBreakpointName } from "alouette";

const bp = useCurrentBreakpointName(); // "base" | "small" | "medium" | "large" | "wide"
```

## Common Mistakes

### HIGH Using SwitchBreakpoints where a responsive class would do

Wrong:

```tsx
<SwitchBreakpointsUsingNull
  base={<View className="flex-col" />}
  medium={<View className="flex-row" />}
/>
```

Correct:

```tsx
<View className="flex-col md:flex-row" />
```

### MEDIUM Building responsive class names dynamically

Wrong:

```tsx
const cls = `${bp}:flex-row`;
<View className={cls} />;
```

Correct:

```tsx
<View className="md:flex-row" />
```

Tailwind v4 only emits classes it sees as literal strings, so a runtime-built
`${bp}:flex-row` is never generated.
