---
name: alouette-navigation
description: >
  Move the user between places: NavBar (destinations), Tabs (views of one
  screen), SidebarNav, HeaderNav, Breadcrumbs, TableOfContents (sections of one
  page), ScrollMap (a scrollbar marking places of a long content). Load when
  building a tab bar, a section switcher, a sidebar or header navigation, a
  breadcrumb trail, an "on this page" list with anchor links or a scroll spy, a
  minimap or overview ruler (the changes of a diff, search results, errors), or
  any navigation between routes: never a RadioButtonGroup, nor a Link wrapped
  around a Text.
sources:
  - packages/alouette/src/ui/navigation/NavBar.tsx
  - packages/alouette/src/ui/navigation/NavBarItem.tsx
  - packages/alouette/src/ui/navigation/HeaderNav.tsx
  - packages/alouette/src/ui/navigation/HeaderNavItem.tsx
  - packages/alouette/src/ui/navigation/Tabs.tsx
  - packages/alouette/src/ui/navigation/Tab.tsx
  - packages/alouette/src/ui/selection/SelectionContext.tsx
  - packages/alouette/src/ui/selection/SegmentedBar.tsx
  - packages/alouette/src/ui/selection/SegmentedItem.tsx
  - packages/alouette/src/ui/selection/useRovingFocus.web.ts
  - packages/alouette/src/ui/navigation/SidebarNav.tsx
  - packages/alouette/src/ui/navigation/SidebarNavSection.tsx
  - packages/alouette/src/ui/navigation/SidebarNavItem.tsx
  - packages/alouette/src/ui/navigation/Breadcrumbs.tsx
  - packages/alouette/src/ui/navigation/BreadcrumbItem.tsx
  - packages/alouette/src/ui/navigation/TableOfContents.tsx
  - packages/alouette/src/ui/navigation/TableOfContentsItem.tsx
  - packages/alouette/src/ui/navigation/CollapsedTableOfContents.tsx
  - packages/alouette/src/ui/navigation/useSectionNavigation.ts
  - packages/alouette/src/ui/navigation/useSectionNavigation.web.ts
  - packages/alouette/src/ui/navigation/scrollSpy.web.ts
  - packages/alouette/src/ui/navigation/currentSection.ts
  - packages/alouette/src/ui/navigation/ScrollMap.tsx
  - packages/alouette/src/ui/navigation/ScrollMapMark.tsx
  - packages/alouette/src/ui/navigation/useScrolledContent.ts
  - packages/alouette/src/ui/navigation/useScrolledContent.web.ts
  - packages/alouette/src/ui/navigation/NavBar.stories.tsx
  - packages/alouette/src/ui/navigation/Tabs.stories.tsx
  - packages/alouette/src/ui/navigation/Breadcrumbs.stories.tsx
  - packages/alouette/src/ui/navigation/TableOfContents.stories.tsx
  - packages/alouette/src/ui/navigation/ScrollMap.stories.tsx
---

This skill builds on alouette-theming. Read it first for the accent model.

# alouette — Navigation

`NavBar` navigates between destinations, `Tabs` switches views on the same screen.
They look the same: pick by what the press does.

|         | `NavBar` / `NavBarItem` | `Tabs` / `Tab`              |
| ------- | ----------------------- | --------------------------- |
| use for | routes, destinations    | views on the current screen |

`NavBar` is deprecated. In new code, where the navigation stands picks the component:

| the navigation               | component                                                       |
| ---------------------------- | --------------------------------------------------------------- |
| around the page it navigates | `SheetWithTabs` with `navigation` (alouette-app-shell/SKILL.md) |
| on the bar of an `AppHeader` | `HeaderNav` ([below](#navigation-on-an-application-bar))        |
| in a sidebar                 | `SidebarNav` ([below](#sidebar-navigation-in-sections))         |

## Setup

```tsx
import { Tabs, Tab } from "alouette";

<Tabs aria-label="Period" defaultValue="week" onValueChange={setPeriod}>
  <Tab value="day" label="Day" />
  <Tab value="week" label="Week" />
  <Tab value="month" label="Month" />
</Tabs>;
```

## Core Patterns

### Controlled vs uncontrolled

Both groups own the value: `defaultValue` for uncontrolled, `value` +
`onValueChange` for controlled. A `NavBar` backed by a router is controlled — its
value is the current route, matched against each item's `href`.

```tsx
<NavBar
  aria-label="Main"
  value={pathname}
  onValueChange={(href) => router.push(href)}
>
  <NavBarItem href="/home" label="Home" />
  <NavBarItem href="/reports" label="Business Reports" />
</NavBar>
```

`NavBarItem` has no `value`: `href` is its identity. It is a real link on web, but
routing stays the app's job, through `onValueChange` or `onPress`.

### Per-item onPress, and expo Router links

An item may navigate itself; its `onPress` then replaces the group's
`onValueChange` for that item. The group must be controlled in that case — its
internal value is never updated. A custom handler that routes must call
`event.preventDefault()` on web, or the anchor reloads the page under it.

expo Router's `<Link asChild>` does it for you:

```tsx
import { Link } from "expo-router";

<NavBar aria-label="Main" value={pathname}>
  <Link href="/home" asChild>
    <NavBarItem label="Home" />
  </Link>
</NavBar>;
```

### Vertical rail

`NavBar` takes `orientation="vertical"`. The bar is content-width: give it a
`className` width for a fixed rail. `Tabs` and `RadioButtonGroup` stay horizontal.

```tsx
<NavBar
  aria-label="Main"
  className="w-[220px]"
  orientation="vertical"
  value={pathname}
  onValueChange={router.push}
>
  <NavBarItem href="/home" label="Home" icon={<HouseRegularIcon />} />
  <NavBarItem href="/reports" label="Business Reports" />
</NavBar>
```

`stretch` makes a horizontal bar, `Tabs` included, fill the width it is given, as on
the stacked line of an `AppHeader` (alouette-app-shell/SKILL.md).

### Sidebar navigation, in sections

An application sidebar with more than a handful of destinations groups them:
`SidebarNav` holds the current value like a `NavBar`, `SidebarNavSection` groups rows
under a `title`, and `SidebarNavItem` is the row. Leave the first section untitled
for the primary destinations.

```tsx
import { SidebarNav, SidebarNavItem, SidebarNavSection } from "alouette";

<SidebarNav aria-label="Main" value={pathname} onValueChange={router.push}>
  <SidebarNavSection>
    <SidebarNavItem
      href="/"
      label="Dashboard"
      icon={<SquaresFourRegularIcon />}
    />
  </SidebarNavSection>
  <SidebarNavSection title="Team">
    <SidebarNavItem
      href="/observers"
      label="Observers"
      icon={<UsersRegularIcon />}
    />
  </SidebarNavSection>
</SidebarNav>;
```

Put it in an `AppSidebar` (alouette-app-shell/SKILL.md), which scrolls it; a short,
flat list of destinations is a vertical `NavBar` instead.

### Navigation on an application bar

A header that fits brand, navigation and session on one line takes `HeaderNav` +
`HeaderNavItem` (alouette-app-shell/SKILL.md), used like a `NavBar`. Reach for
`NavBar` when the navigation is the screen's main control (the stacked line of a
header, a sidebar rail). A `HeaderNavItem` takes a free-form `badge`, where the
others take a `count` (below).

```tsx
<HeaderNav aria-label="Main" value={pathname} onValueChange={router.push}>
  <HeaderNavItem href="/home" label="Home" icon={<HouseRegularIcon />} />
  <HeaderNavItem
    href="/inbox"
    label="Inbox"
    aria-label="Inbox, 3 unread"
    badge={<Badge size="sm">3</Badge>}
  />
</HeaderNav>
```

### Count

`NavBarItem` and `SidebarNavItem` take a `count` of what waits at the
destination (unread, pending), shown from 1. It is added to the accessible name:
word it with `countLabel` (the bare number by default). `countAccent` colors it.

```tsx
<SidebarNavItem
  href="/proposals"
  label="Proposals"
  icon={<TrayRegularIcon />}
  count={pending}
  countLabel={(count) => t("nav.pending", { count })} // "Proposals, 3 pending"
/>
```

Keep `label` the bare destination: `label="Proposals (3)"` styles the count as
the label and cannot take an accent.

### Icon-only pill

`variant="icon"` shows each item's `icon` alone. `label` stays required, as its
accessible name.

```tsx
<Tabs aria-label="View" variant="icon" defaultValue="list">
  <Tab value="list" label="List" icon={<ListRegularIcon />} />
  <Tab value="grid" label="Grid" icon={<SquaresFourRegularIcon />} />
</Tabs>
```

### Leading icon

`icon` takes an icon element, sized and tinted for you; `activeIcon`, typically its
duotone twin, replaces it on interaction and while the item is selected, with
`activeAccent` to tint it (alouette-icons/SKILL.md).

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

### Wiring tab panels

`Tab` passes `id` and `aria-controls` through; render the panel yourself and
point it back at the tab. `Tabs` renders no panel. Panels that open beside
the screen and fold away, and destinations drawn as tabs joined to the page they
show, are `SheetWithTabs` (alouette-app-shell/SKILL.md).

```tsx
<Tabs aria-label="Ranges" value={range} onValueChange={setRange}>
  <Tab id="tab-week" aria-controls="panel-week" value="week" label="Week" />
</Tabs>
<Box className="surface" role="tabpanel" id="panel-week" aria-labelledby="tab-week">…</Box>
```

### Breadcrumbs — the trail to the current page

From the root down to the page being viewed. The last crumb rendered is the current
page, the others are links routed through `onNavigate`.

```tsx
<Breadcrumbs onNavigate={router.push}>
  <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
  <BreadcrumbItem href="/reports" label="Reports" />
  {report && <BreadcrumbItem href={report.href} label={report.name} />}
</Breadcrumbs>
```

The separator, conditional crumbs and `<Link asChild>`:
[references/breadcrumbs.md](references/breadcrumbs.md).

### Table of contents: the sections of a long page

`TableOfContents` links to places within the page and marks the one being read;
`SidebarNav` links to routes. An item's `value` is the `id` of its section's
heading, and its sub-sections are its children.

```tsx
import { SectionTitle, TableOfContents, TableOfContentsItem } from "alouette";

<View className="flex-row items-start gap-xl">
  <TableOfContents
    className="w-[220px] web:sticky web:top-[88px]"
    scrollOffset={80}
  >
    <TableOfContentsItem value="install" label="Install">
      <TableOfContentsItem value="fonts" label="Fonts" />
    </TableOfContentsItem>
    <TableOfContentsItem value="usage" label="Usage" />
  </TableOfContents>
  <View className="shrink grow basis-0">
    <SectionTitle id="install">Install</SectionTitle>…
  </View>
</View>;
```

On web it needs nothing else: it follows the scroll of the window or of the
`ScrollView` around the sections, and a press scrolls, updates the URL hash and
moves the focus to the heading. `scrollOffset` clears a sticky header, for a link
opened directly on a hash too. Native scrolls from `onNavigate`, which web never
calls.

On a narrow screen, `collapsed` leaves one mark per section, and the table opens
over the page on hover or press. The responsive pair, a list taller than the
screen, native and headings of your own:
[references/table-of-contents.md](references/table-of-contents.md).

### Scroll map: where things are in a long content

A thin bar standing for the whole content: marks where something is worth seeing,
a thumb over the part in view. A press or a drag scrolls there.

```tsx
import { ScrollMap, ScrollMapMark } from "alouette";

<View className="h-[480px] flex-row gap-xs">
  <ScrollView className="shrink grow basis-0">
    <View id="diff">{lines}</View>
  </ScrollView>
  <ScrollMap aria-label="Changes" contentId="diff" total={lineCount}>
    <ScrollMapMark start={12} size={8} accent="danger" lane="left" />
    <ScrollMapMark start={20} size={3} accent="success" lane="right" />
  </ScrollMap>
</View>;
```

The row needs a bounded height, which the map fills. Marks told apart by their color
take a `lane` each. The window scrolling, native
and lines of uneven height: [references/scroll-map.md](references/scroll-map.md).

## Common Mistakes

### HIGH Passing an options array instead of children

Wrong:

```tsx
<Tabs options={[{ value: "day", label: "Day" }]} />
```

Correct:

```tsx
<Tabs aria-label="Period" defaultValue="day">
  <Tab value="day" label="Day" />
</Tabs>
```

### HIGH Using Tabs for route navigation (or NavBar for in-page views)

Wrong:

```tsx
<Tabs value={pathname} onValueChange={router.push}>
  …
</Tabs>
```

Correct:

```tsx
<NavBar aria-label="Main" value={pathname} onValueChange={router.push}>
  …
</NavBar>
```

Assistive tech announces a tab as a panel on the same screen, a link as a
destination.

### HIGH Navigating with a RadioButtonGroup, or a Link wrapped around a Text

Wrong:

```tsx
<RadioButtonGroup value={pathname} onValueChange={router.push}>
  <RadioButton value="/home" label="Home" />
</RadioButtonGroup>

<Link href="/reports">
  <Text className="text-accent">Go to reports</Text>
</Link>
```

Correct:

```tsx
<NavBar aria-label="Main" value={pathname}>
  <Link href="/home" asChild>
    <NavBarItem label="Home" />
  </Link>
  <Link href="/reports" asChild>
    <NavBarItem label="Business Reports" />
  </Link>
</NavBar>
```

`RadioButtonGroup` announces a value being edited and emits no link on web. A `Link`
around a `Text` has no interactive state, no focus outline and too small a target.

### MEDIUM Item onPress on an uncontrolled group

Wrong:

```tsx
<NavBar aria-label="Main" defaultValue="/home">
  <NavBarItem href="/settings" label="Settings" onPress={handlePress} />
</NavBar>
```

Correct:

```tsx
<NavBar aria-label="Main" value={pathname}>
  <NavBarItem href="/settings" label="Settings" onPress={handlePress} />
</NavBar>
```

`onPress` replaces the group's selection callback, so the uncontrolled value never
changes.

### MEDIUM Navigating from an item onPress without preventDefault

Wrong:

```tsx
<NavBarItem
  href="/settings"
  label="Settings"
  onPress={() => router.push("/settings")}
/>
```

Correct:

```tsx
<Link href="/settings" asChild>
  <NavBarItem label="Settings" />
</Link>
```

Without `preventDefault`, the page reloads on top of the JS navigation.

### MEDIUM Hand-rolling the bar with PressableBox

Wrong:

```tsx
<Box className="surface lowered flex-row">
  <PressableBox variant="soft">…</PressableBox>
</Box>
```

Correct: use `NavBar` / `Tabs`.

### HIGH Scrolling from a TableOfContents onValueChange

Wrong:

```tsx
<TableOfContents onValueChange={(id) => scrollToSection(id)}>…</TableOfContents>
```

Correct:

```tsx
<TableOfContents onNavigate={(id) => scrollToSection(id)}>…</TableOfContents>
```

On web `onValueChange` also reports the section the reader scrolled to, so the page
would jump under them. `onNavigate` is native only: web scrolls by itself.

### LOW Omitting aria-label on the group

Name both, especially when a screen has more than one.

See also: alouette-inputs/SKILL.md for `RadioButtonGroup`, the same material with
`radiogroup` semantics; alouette-icons/SKILL.md for importing icon elements.
