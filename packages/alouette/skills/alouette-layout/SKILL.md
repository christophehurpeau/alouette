---
name: alouette-layout
description: >
  Build a screen's structure: cards with the surface utilities on a Box, rows
  and columns, SectionTitle, the page column, scrollable screens and long
  lists with their safe areas, centered screens, SplitPane for two panes the
  user resizes, gradient and glow backgrounds, the spacing, radius and shadow
  scale. Load when building screen structure, cards, a section heading,
  spacing, a scrollable screen, a resizable panel, a splitter, a list beside
  its detail, or a background. The shell around every screen is
  alouette-app-shell.
sources:
  - packages/alouette/src/ui/containers/Box.tsx
  - packages/alouette/scripts/build-css.ts
  - packages/alouette/src/ui/stacks/Separator.tsx
  - packages/alouette/src/ui/layout/SectionTitle.tsx
  - packages/alouette/src/ui/layout/GradientBackground.tsx
  - packages/alouette/src/ui/layout/GradientScrollView.tsx
  - packages/alouette/src/ui/layout/GlowBackground.tsx
  - packages/alouette/src/ui/layout/ScreenCenterLayout.tsx
  - packages/alouette/src/ui/layout/ScreenScrollView.tsx
  - packages/alouette/src/ui/layout/ScreenFlatList.tsx
  - packages/alouette/src/ui/layout/ScreenSectionList.tsx
  - packages/alouette/src/ui/layout/useScreenListSlots.tsx
  - packages/alouette/src/ui/layout/SplitPane.tsx
  - packages/alouette/src/ui/layout/screenChrome.ts
  - packages/alouette/src/core/SafeAreaEdgesContext.tsx
  - packages/alouette/src/core/resolveScreenSafeAreaPadding.ts
  - packages/alouette/src/core/useScreenSafeAreaPadding.ts
  - packages/alouette/src/ui/layout/useScreenContainerProps.ts
  - packages/alouette/src/config/tokens.stories.tsx
---

This skill builds on alouette-theming. Read it first for the token model.

# alouette — Layout

Compose structure from `View`/`Box`, stacks and `Separator`, raised with the
`surface` utilities and sized with the alouette spacing/radius/shadow scale (not
the raw Tailwind numeric scale).

## Setup

```tsx
import { Box, View, Text } from "alouette";

<Box className="surface">
  <View className="gap-m">
    <Text className="font-heading-bold text-xl">Card title</Text>
    <Text>Body</Text>
  </View>
</Box>;
```

## Core Patterns

### Rows and columns

Arrange children with a `View` and flex classes. A `View` is already a column
on React Native and react-native-web, so a column needs no direction class; a
row is `flex-row`, a wrapping row `flex-row flex-wrap`. Add `gap-*` for spacing,
and switch direction at a breakpoint with a prefix.

```tsx
<View className="gap-xs">…</View>
<View className="flex-row items-center gap-m">…</View>
<View className="flex-col md:flex-row gap-m">…</View>
```

### Surfaces (raised containers)

A raised card is a `Box` with the `surface` utility, plus `accent` on the `Box` when
it takes one. Every class written after `surface` overrides its own part, and
every class takes a breakpoint prefix:

- size (padding + radius, one class): `surface-xxs` · `surface-xs` · `surface-sm`
  · `surface-md` (default) · `surface-lg`
- ground: `bg-surface` · `bg-highlight` · `bg-highlight-accent` · `bg-translucent`
  · `lowered` (the lowered ground **and** its inset shadow, never split)
- elevation: `shadow-s` · `shadow-m` · `shadow-l`
- used **instead of** `surface`: `surface-flat`, the card with a hairline in place
  of the shadow, for a card on another card's ground or a dense grid of cards ·
  `surface-popover`, the panel a popover opens in

```tsx
<Box className="surface shadow-m surface-sm md:surface-lg">Elevated</Box>
<Box className="surface lowered surface-sm">Sunken</Box>
<Box accent="info" className="surface">Info card</Box>
<Box className="surface">
  <Box className="surface-flat surface-sm">Card inside a card</Box>
</Box>
<Box className="surface-popover">{menuRows}</Box>
```

Never write `shadow-none border border-border-muted` by hand: that is
`surface-flat`.

A card inside a card is flat only when it stands on the outer card's own ground.
On a distinct background between them (a diff's tinted lines, media, a map), keep
it raised, as `surface bg-highlight`: `bg-highlight` stays neutral inside an accent
scope.

```tsx
<Box className="surface surface-xxs">
  {codeRows}
  <Box className="surface bg-highlight surface-sm">{commentThread}</Box>
  {moreCodeRows}
</Box>
```

Size a surface with a `surface-*` class, not a hand-picked `p-*` + `rounded-*`.
Override one side after it when a layout needs it (`surface-sm py-0`).

A read-only section behind one edit button is `EditableSection`
(alouette-data/SKILL.md), not a hand-built heading row on a bare surface.

### Sections on the screen ground

Never stand raised material on raised material: a `PressableListItem` or a
`PressableBox` carries its own ground and shadow, so a list of pressable rows
stands on the screen ground, headed by a `SectionTitle` (a heading, `level` 2 by
default). Keep `surface` for static content.

```tsx
import { SectionTitle } from "alouette";

<View className="gap-xs">
  <SectionTitle icon={<EyeRegularIcon />} accent="info">
    Waiting for your review
  </SectionTitle>
  {rows}
</View>;
```

### Boxes

`Box` is a themed `View` (accepts `accent`). `InteractiveBox` adds press/hover
transitions. `SafeAreaBox` pads by the device safe-area insets.

```tsx
import { Box, SafeAreaBox } from "alouette";

<SafeAreaBox>
  <Box accent="brand">…</Box>
</SafeAreaBox>;
```

### Separator

```tsx
import { Separator } from "alouette";

<Separator />            {/* horizontal */}
<Separator vertical />   {/* vertical */}
```

### Background gradient

```tsx
import { GradientBackground, GradientScrollView } from "alouette";

<GradientBackground accent="brand" />

<GradientScrollView accent="brand">
  {content}
</GradientScrollView>;
```

`GlowBackground` bleeds soft glows from the top corners over `bg-screen` instead:
`accent` from the left, the optional `secondaryAccent` from the right. It is an
absolute overlay, so it goes first inside a `relative` (or full-height) container.

```tsx
import { GlowBackground } from "alouette";

<View className="h-screen bg-screen">
  <GlowBackground accent="brand" secondaryAccent="info" />
  <ScrollView className="flex-1">{content}</ScrollView>
</View>;
```

### Page column

`page-container` is the boxed column of a page: centered, up to `max-w-page`
(1200px), with the gutter of `AppHeader`, so the content starts under the brand at
every width. Never rewrite it as `mx-auto max-w-[1200px] px-…`. `max-w-page` alone
is the width without the gutter.

```tsx
<AppLayout header={<AppHeader brand={brand} />}>
  <View className="page-container gap-l py-l">{screen}</View>
</AppLayout>
```

### Screen scroll containers

`ScreenScrollView`, `ScreenFlatList` and `ScreenSectionList` are the scrollable
body of a screen, with the safe-area insets applied to their content. Extend them
through `className` / `contentContainerClassName`.

```tsx
import { ScreenScrollView, ScreenFlatList } from "alouette";

<ScreenScrollView contentContainerClassName="p-m gap-m">{content}</ScreenScrollView>

<ScreenFlatList<Contact>
  data={contacts}
  contentContainerClassName="p-m gap-xxs"
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <ContactRow {...item} />}
/>
```

They pad every edge an ancestor `SafeAreaScope` has not declared consumed. Your own
chrome that already applies an inset declares it once; nested scopes merge:

```tsx
{
  /* header applies insets.top itself */
}
<SafeAreaScope consumedEdges={["top"]}>
  {/* bottom bar applies insets.bottom */}
  <SafeAreaScope consumedEdges={["bottom"]}>
    {/* pads left/right only */}
    <ScreenScrollView>…</ScreenScrollView>
  </SafeAreaScope>
</SafeAreaScope>;
```

`edges` overrides the scope for one screen (`edges={["bottom"]}`, `edges={[]}`), and
`useScreenSafeAreaPadding(edges?)` gives a custom container the same padding.

A transparent native header (the default on iOS 26 with Expo Router 58, unless the
screen sets `headerTransparent: false` or a `headerStyle.backgroundColor`) lays
over the content. Declare its height so Android clears it as well:

```tsx
import { useHeaderHeight } from "expo-router/react-navigation";

<Stack screenOptions={{ headerTransparent: false }}>
  {/* a screen over a background image keeps the glass header */}
  <Stack.Screen name="hero" options={{ headerTransparent: true }} />
</Stack>;

function HeroScreen() {
  return (
    <SafeAreaScope topOverlayHeight={useHeaderHeight()}>
      <ScreenScrollView>…</ScreenScrollView>
    </SafeAreaScope>
  );
}
```

### A long list under the app's header

A screen that is one long virtualized list never goes inside `AppLayout` /
`AppShell`, which are a `ScrollView`: the nested list stops virtualizing.
`ScreenFlatList` and `ScreenSectionList` take the shell's `header` and `footer`
instead, scrolled with the rows. Leave the list's content container unpadded and
give each row its column (`page-container`). The screen's own list header, the
safe area and the sticky section headers:
[references/long-list-screen.md](references/long-list-screen.md).

### Centered single-purpose screens

`ScreenCenterLayout` is the sign-in / splash / empty-state frame: three slots in
a column filling its parent, `content` centered in the space the other two
leave.

```tsx
import { ScreenCenterLayout, ScreenScrollView } from "alouette";

<ScreenScrollView contentContainerClassName="p-m">
  <ScreenCenterLayout
    header={<BrandLogo icon={<BirdRegularIcon />} />}
    content={<SignInForm />}
    footer={<Text className="text-sm text-muted">v2.4.0</Text>}
  />
</ScreenScrollView>;
```

All three slots are required: pass `null` for one that has nothing in it. It
scrolls nothing and applies no insets: put it in a screen scroll container or in
the shell's `main`.

### SplitPane: two panes the user resizes

A list and its detail, an editor and its preview, a sidebar of adjustable width:
exactly two children, with a divider between them that is dragged, or moved with
the keyboard.

```tsx
import { ScrollView, SplitPane, SwitchBreakpointsUsingNull } from "alouette";

<SwitchBreakpointsUsingNull
  base={<MessageList />}
  medium={
    <SplitPane
      aria-label="Messages"
      className="flex-1"
      defaultSize={storedSize ?? 35}
      min={20}
      max={60}
      onSizeCommit={storeSize}
    >
      <ScrollView className="flex-1">{list}</ScrollView>
      <ScrollView className="flex-1">{detail}</ScrollView>
    </SplitPane>
  }
/>;
```

- Sizes are the first pane's percentage of the container. `orientation="vertical"`
  sets it above the second one.
- Store the size from `onSizeCommit`, called once the user is done; `onSizeChange`
  fires all along a drag.
- `className` gives it its room, `flex-1` or a height, in a parent of a definite
  height: inside the shell, that is the shell's `fill` (alouette-app-shell/SKILL.md).
- A pane clips and does not scroll: put a `ScrollView` in it.
- `aria-label` names the first pane, whose size the divider sets.
- On a phone, show one pane at a time, as above: it does not stack by itself.
- For more than two panes, nest one in a pane, with `className="flex-1"`.
- `min={0}` lets the first pane fold away. A side column that folds by itself when
  the row runs out of width is `PeekRail`, and an application's fixed navigation
  column `AppSidebarLayout` (alouette-app-shell/SKILL.md).

### Inside the application shell

The header, rail and footer around every screen — `AppLayout`, `AppShell`,
`AppSidebarLayout`, `AppHeader` and its slots — are alouette-app-shell/SKILL.md.
Each of them is the scroll container and applies the insets itself, so the
screen inside is a plain `View` (`page-container` for its column), never a
screen scroll container.

## Common Mistakes

### HIGH Reaching for the removed Surface and stacks

`Surface`, `HStack`, `VStack` and `Stack` no longer exist: a card is
`<Box className="surface …">`, a row `<View className="flex-row …">`. A navigation
`Stack` (expo-router) is unrelated. Rewriting an app that still uses them:
alouette-migration/SKILL.md.

### MEDIUM Using the raw Tailwind numeric scale instead of tokens

Wrong:

```tsx
<View className="gap-2 p-4 rounded-lg">…</View>
```

Correct:

```tsx
<View className="gap-xs p-m rounded-sm">…</View>
```

The default Tailwind scale drifts from the design-system rhythm.

### MEDIUM Reaching for expo-linear-gradient for backgrounds

Wrong:

```tsx
import { LinearGradient } from "expo-linear-gradient";
<LinearGradient colors={["#fff", "#eee"]} />;
```

Correct:

```tsx
import { GradientBackground } from "alouette";
<GradientBackground accent="brand" />;
```

alouette's gradients need no gradient library.

## References

- [Spacing, radius & shadow scale](references/spacing-radius-shadow.md)

See also: alouette-responsive/SKILL.md — switch between layout variants by breakpoint.
