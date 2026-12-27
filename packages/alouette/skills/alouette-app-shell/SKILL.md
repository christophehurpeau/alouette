---
name: alouette-app-shell
description: >
  The chrome around every screen of an app. AppLayout is the shell at one call
  site: a header, an optional rail and a footer scrolling with the page, the
  screen in its main landmark with the safe-area insets already applied.
  AppShell with AppShellSidebar and AppShellMain is the same shell rendered
  once in a root layout, each route deciding whether it has a rail.
  AppSidebarLayout is for an application (a dashboard, a back office)
  navigated from a fixed AppSidebar, falling back to a header on small
  screens. PeekRail is a side column that folds to a strip and peeks back over
  the content. AppHeader is the banner, filled from caller-composed slots:
  AppHeaderBrand with a BrandLogo, HeaderNav for text destinations on the bar,
  AppHeaderActions, and the session — AppHeaderAccount signed in,
  AppHeaderSignIn signed out, never a "Guest" account menu. Load when building
  an app header, a site or app shell, a sidebar layout, a collapsible column,
  a brand logo, or the sign-in button or account menu of a header.
sources:
  - packages/alouette/src/ui/layout/AppLayout.tsx
  - packages/alouette/src/ui/layout/AppShell.tsx
  - packages/alouette/src/ui/layout/AppSidebarLayout.tsx
  - packages/alouette/src/ui/layout/AppSidebar.tsx
  - packages/alouette/src/ui/layout/AppSidebarAccount.tsx
  - packages/alouette/src/ui/layout/PeekRail.tsx
  - packages/alouette/src/ui/layout/AppHeader.tsx
  - packages/alouette/src/ui/layout/AppHeaderBrand.tsx
  - packages/alouette/src/ui/navigation/HeaderNav.tsx
  - packages/alouette/src/ui/navigation/HeaderNavItem.tsx
  - packages/alouette/src/ui/layout/AppHeaderActions.tsx
  - packages/alouette/src/ui/layout/AppHeaderAccount.tsx
  - packages/alouette/src/ui/layout/AppHeaderSignIn.tsx
  - packages/alouette/src/ui/layout/BrandLogo.tsx
---

This skill builds on alouette-layout (the screen inside the shell) and
alouette-navigation (the `NavBar` and `SidebarNav` it holds). Read them first.

# alouette — Application shell

The shell around every screen: `AppLayout` at one call site, or `AppShell` +
`AppShellSidebar` + `AppShellMain` composed per route; and `AppSidebarLayout`
for an application whose navigation lives in a fixed sidebar. Each one is the
scroll container and applies the safe-area insets, so the screen inside is a
plain `View` — never a `ScreenScrollView`.

## AppLayout

`AppLayout` is the shell around a screen: a header, an optional left sidebar
beside the screen, and a footer, all scrolling together as one page — the bar
comes back by scrolling up rather than being pinned chrome. Every slot is
composed by the caller; the layout places them, puts the screen in a `main`
landmark sized to what is left, and applies the safe-area insets around the body,
so the screen inside needs **no scroll container and no insets of its own**.

```tsx
import {
  AppHeader,
  AppHeaderBrand,
  AppLayout,
  NavBar,
  NavBarItem,
} from "alouette";

<AppLayout
  header={
    <AppHeader brand={<AppHeaderBrand title="Alouette" href="/" />}>
      <NavBar
        stretch
        aria-label="Main"
        value={pathname}
        onValueChange={router.push}
      >
        <NavBarItem href="/home" label="Home" />
      </NavBar>
    </AppHeader>
  }
  sidebar={
    <NavBar
      orientation="vertical"
      className="w-[220px] grow"
      aria-label="Sections"
      value={section}
      onValueChange={setSection}
    >
      …
    </NavBar>
  }
  footer={<Footer />}
>
  {screen}
</AppLayout>;
```

## AppHeader and its slots

`AppHeader` is the `banner`: `brand` in the start slot, `actions` in the end
slot, and its children are the navigation slot. From `md` on web the three sit on
one boxed line in reading order, the navigation packed against the brand and the
free space left on the actions side; below that — and on native at every width —
brand and actions share the first line and the navigation spans the second (hence
`stretch` on a `NavBar`). `navAlign="center"` is the alternative single-line
layout: the start slot grows too, so the navigation lands in the middle, and it
stays centered even without `actions` (the end slot is rendered empty to balance
it). `size` is `"xs" | "sm" | "md"`, `variant` is `"bar"` (default, its own ground
plus a downward shadow) or `"transparent"` (for a landing hero), `contentWidth` is
`"boxed"` (default, max 1200px) or `"full"`. It pads its own top safe-area inset
unless an ancestor `SafeAreaScope` already consumed the edge
(`withSafeAreaTop={false}` opts out).

The navigation slot takes either material. `HeaderNav` + `HeaderNavItem`
is the bar's own: text destinations sitting directly on it, the current one
underlined in the group's accent, so it fits beside the brand — which is what
the default `navAlign="start"` is for. `NavBar` (alouette-navigation/SKILL.md) is
the segmented bar, a control of its own, so a header carrying one takes
`navAlign="center"` — the alignment follows the material, never the design's
mood.

```tsx
<AppHeader
  brand={<AppHeaderBrand title="Alouette" href="/" />}
  actions={<AppHeaderSignIn label="Log in" href="/login" />}
>
  <HeaderNav aria-label="Main" value={pathname} onValueChange={router.push}>
    <HeaderNavItem href="/home" label="Home" />
    <HeaderNavItem
      href="/inbox"
      label="Inbox"
      aria-label="Inbox, 3 unread"
      badge={<Badge size="sm">3</Badge>}
    />
  </HeaderNav>
</AppHeader>
```

`HeaderNav` owns the value like every other selection group (`value` +
`onValueChange`, or `defaultValue`) and its items match it against their own
`href` — the same `link` + `aria-current="page"` semantics as `NavBarItem`, with
the same `icon` / `activeIcon` / `activeAccent`, plus a `badge` rendered after
the label. A badge is not part of the accessible name, so name the item with
`aria-label` when the label alone no longer does. Every item is a 44px tap target
whose affordance is the bar's `soft` fill; the underline is state, never the
affordance.

The slot components: `AppHeaderBrand` (`title`, optional `subtitle` and
`brandLogo`; given `href` or `onPress` it becomes a real pressable, at least a
control tall, instead of a row wrapped in a link; its title is smaller in an
`AppSidebar`'s column, and title and subtitle are cut to one line where the room
is short), `BrandLogo` (an icon on an accent disc;
`accent="neutral"` over a ground of its own accent, such as a `transparent`
header's hero, where the accented disc fades in dark mode),
`AppHeaderActions` (spaces the end-slot controls) and `AppHeaderAccount` — the
signed-in account as one `Avatar` trigger opening a `Menu` of `MenuItem`s, which
is where session actions belong rather than in the bar itself.

Signed out, the session is `AppHeaderSignIn` instead: a `Button` with the bar's
sizing, in the bar itself, because a visitor has exactly one action and it must
stay one press away. Pass it straight as `actions`, or beside a secondary
neutral `soft` "Sign up" (`accent="neutral" variant="soft"`: a neutral `tonal`
ground is the bar's own white) inside an `AppHeaderActions`. It takes the `Button`
props (`label` in place of `text`, `icon`, `accent`, `variant`, `disabled`) plus
`href`, the in-app destination — a real `<a>` on web, ignored on native, where
expo Router's `<Link asChild>` supplies the `onPress`. A destination outside the
app on native takes an `ExternalLinkButton` (alouette-external-links/SKILL.md) in
the slot instead.

```tsx
<AppHeader
  brand={<AppHeaderBrand title="Alouette" href="/" />}
  actions={<AppHeaderSignIn label="Log in" href="/login" />}
>
  {navigation}
</AppHeader>
```

A light/dark switch goes in the same actions slot as a `ColorModePicker`
(alouette-inputs/SKILL.md) — one pill of icon-only chips, never two loose
`IconButton`s. It reports the stored `ColorModePreference` only; the app applies
it by passing it to a `ScopedTheme` (alouette-theming/SKILL.md) and persists
it.

A phone has room for the brand and the session only: beside them the picker
pushes the actions onto a line of their own, orphaned under the brand. Below
`sm` it leaves the bar (`hidden sm:flex`) for the `AppHeaderAccount` menu's
`header` (`sm:hidden`), both bound to the one preference — only the visible one
is exposed. Signed out, the bar keeps the one `AppHeaderSignIn`: the picker and
a secondary "Sign up" come back from `sm`. The navigation line has no room for
labels either: four labeled destinations of a stretched `NavBar` cut to a letter
each, so below `sm` it is `variant="icon"`, the labels staying the accessible
names (a `NavBar` per breakpoint, `sm:hidden` and `hidden sm:flex`).

```tsx
<AppHeader
  brand={
    <AppHeaderBrand
      title="Alouette"
      brandLogo={<BrandLogo icon={<BirdRegularIcon />} />}
      href="/"
    />
  }
  actions={
    <AppHeaderActions>
      <View className="hidden sm:flex">
        <ColorModePicker value={preference} onValueChange={setPreference} />
      </View>
      <IconButton
        icon={<BellRegularIcon />}
        aria-label="Notifications"
        variant="soft"
      />
      <AppHeaderAccount
        name="Ada Lovelace"
        header={
          <View className="flex-row items-center justify-between gap-sm sm:hidden">
            <Text className="text-sm text-muted">Color mode</Text>
            <ColorModePicker value={preference} onValueChange={setPreference} />
          </View>
        }
      >
        <MenuItem label="Profile" onPress={openProfile} />
        <MenuItem label="Log out" accent="danger" onPress={logout} />
      </AppHeaderAccount>
    </AppHeaderActions>
  }
>
  {navigation}
</AppHeader>
```

## Shell composed per route

`AppLayout` decides the whole shell at one call site. When the shell is rendered
**once** for a whole app — a root layout around a router outlet — but the rail
belongs to one section of it, compose the same shell from its parts instead:
`AppShell` (scroll container, header, footer, and the row the body sits in) plus
a per-route `AppShellSidebar` and `AppShellMain`.

```tsx
// app/_layout.tsx — the shell, once
<AppShell header={<AppHeader … />} footer={<Footer />}>
  <Slot />
</AppShell>

// app/(reports)/_layout.tsx — this section, and only it, owns a rail
<>
  <AppShellSidebar>
    <NavBar
      orientation="vertical"
      className="w-[220px] grow"
      aria-label="Sections"
      value={pathname}
    >
      <NavBarItem href="/reports/weekly" label="Weekly" />
    </NavBar>
  </AppShellSidebar>
  <AppShellMain>
    <Slot />
  </AppShellMain>
</>

// a route with no rail
<AppShellMain>{screen}</AppShellMain>
```

`AppShell` renders **no landmark of its own**: each route composing the body
brings its own `AppShellMain`, one per rendered shell. The rail is a sibling
placed **before** the main, never inside it — inside would put the navigation in
the `main` landmark. Everything else is what `AppLayout` does, since that is the
same component underneath: one scroll container, every safe-area edge declared
consumed for the body, and a `web:sticky` rail slot.

Source: packages/alouette/src/ui/layout/AppLayout.tsx; ui/layout/AppShell.tsx;
ui/layout/AppHeader.tsx

## AppSidebarLayout — an application with a sidebar

For an application rather than a site: from `sidebarBreakpoint` (`lg` by
default) the frame is fixed to the viewport, the `sidebar` stands on its lowered
ground, and the screen sits in a raised `bg-screen` panel inset in it — the one
scroll container, so the sidebar never moves. Below it the sidebar is hidden and
`header` takes over, scrolling with the screen exactly as in an `AppShell`. Both
are one tree switched by breakpoint classes, so crossing the breakpoint keeps
the screen mounted.

```tsx
<AppSidebarLayout
  aria-label="Application"
  className="h-screen"
  sidebar={
    <AppSidebar brand={brand} header={scopeSelects} footer={<AppSidebarAccount … />}>
      <SidebarNav aria-label="Main" value={pathname} onValueChange={router.push}>
        …
      </SidebarNav>
    </AppSidebar>
  }
  header={<AppHeader brand={brand} actions={actions}>{primaryNavBar}</AppHeader>}
>
  <View className="gap-l p-m md:p-l">{screen}</View>
</AppSidebarLayout>;
```

`children` is plain content in the `main` landmark — never a `ScreenScrollView`.
The sidebar slot, the `AppSidebar` column and its account row, the color mode
picker in each tree, the `complementary` landmark and the breakpoint choice:
[references/app-sidebar-layout.md](references/app-sidebar-layout.md).

Source: packages/alouette/src/ui/layout/AppSidebarLayout.tsx

## PeekRail — a column that folds away

A screen with a list beside its content (places, conversations, files) runs out
of width before a phone does. `PeekRail` is that first column: docked, it is in
the row; `collapsed`, a strip stays at its edge and the content shows over what
is beside it, on hover or once pinned by the strip's button (keyboard, touch),
until pressed again or Escape.

```tsx
const [width, setWidth] = useState<number>();

<View
  className="flex-1 flex-row"
  onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
>
  <PeekRail
    collapsed={width !== undefined && width < 900}
    aria-label="Conversations"
    className="w-[260px]"
  >
    <ConversationList />
  </PeekRail>
  <View className="min-w-0 flex-1">{conversation}</View>
</View>;
```

- The app decides `collapsed`, from the row's own width rather than a
  breakpoint (the window says nothing of what other columns take), or from a
  shortcut.
- The content is never remounted: its state and its scroll position survive
  collapsing, docking and peeking. Never render it twice, once per state.
- It pushes nothing while it peeks and dims nothing: it is not a dialog. On a
  phone, where the strip alone costs too much, the navigation goes in the
  header (`AppSidebarLayout`).

Source: packages/alouette/src/ui/layout/PeekRail.tsx

## A screen that scrolls its own parts — `fill`

An editor, a terminal or a map scrolls inside itself and needs a definite
height, which a scroll container's content never has. `fill` on `AppShell`,
`AppLayout` or `AppSidebarLayout` gives the screen exactly the room the chrome
leaves and stops the shell from scrolling; the screen fills it with `flex-1`.
Never size such a screen from the viewport (`h-dvh`, a `calc()` of the
chrome's height): under a header the page then scrolls by the header's height.

```tsx
// app/_layout.tsx — the shell once; only the editor route fills it
<AppShell fill={route === "editor"} header={<AppHeader … />}>
  <AppShellMain>
    <Slot />
  </AppShellMain>
</AppShell>

// the editor route
<View className="flex-1 flex-row">
  <FileTree className="w-[260px]" />
  <ScrollView className="flex-1">{lines}</ScrollView>
</View>
```

Only classes change with `fill`, so a root layout switches it per route without
remounting the screen. The header and the footer stay in view, since nothing
scrolls them away.

Source: packages/alouette/src/ui/layout/AppShell.tsx;
ui/layout/AppSidebarLayout.tsx

## Common Mistakes

### HIGH Signed-out header hidden behind a "Guest" account menu

Wrong:

```tsx
<AppHeaderAccount name="Guest" icon={<UserRegularIcon />}>
  <ExternalLink as={MenuItem} href={`${authOrigin}/login`} label="Login" />
</AppHeaderAccount>
```

Correct:

```tsx
<AppHeaderSignIn label="Login" href="/login" />
```

`AppHeaderAccount` is the signed-in session: an avatar standing for a person,
opening the several actions that person has. A signed-out visitor has one, so
wrapping it in an account menu invents an identity nobody has and buries the
only call to action behind a second press. `AppHeaderSignIn` is the signed-out
counterpart: a button in the bar, one press. When the destination is outside the
app, an `ExternalLinkButton` goes in the slot the same way — still a button in
the bar, never a menu.

Source: packages/alouette/src/ui/layout/AppHeaderSignIn.tsx

### MEDIUM Putting a screen scroll container inside AppLayout

Wrong:

```tsx
<AppLayout header={<AppHeader … />}>
  <ScreenScrollView contentContainerClassName="p-m">{content}</ScreenScrollView>
</AppLayout>
```

Correct:

```tsx
<AppLayout header={<AppHeader … />}>
  <View className="p-m gap-m">{content}</View>
</AppLayout>
```

`AppLayout` is itself the scroll container — the header and footer scroll with
the page — and it declares every safe-area edge consumed for its body. A nested
scroll container gives a second scrollable inside the first and pads insets that
are already applied.

A screen that is one long list is the exception that leaves the shell: a list
nested in it stops virtualizing, so that route renders a `ScreenFlatList` /
`ScreenSectionList` carrying the shell's `header` and `footer` itself
(alouette-layout/SKILL.md).

Source: packages/alouette/src/ui/layout/AppLayout.tsx

### MEDIUM An AppLayout per route to give one section a sidebar

Wrong:

```tsx
// every route rebuilds the whole shell to change the rail
<AppLayout header={<AppHeader … />} sidebar={<NavBar …/>} footer={<Footer />}>
  {screen}
</AppLayout>
```

Correct:

```tsx
// the shell once, in the root layout
<AppShell header={<AppHeader … />} footer={<Footer />}>
  <Slot />
</AppShell>

// the section that owns a rail composes the body
<>
  <AppShellSidebar>
    <NavBar orientation="vertical" className="w-[220px] grow" …/>
  </AppShellSidebar>
  <AppShellMain>
    <Slot />
  </AppShellMain>
</>
```

A shell per route remounts the scroll container, the header and the footer on
every navigation — the scroll position, the header state and the safe-area
padding all reset. `AppShell` keeps one shell and lets the route decide the body.

Source: packages/alouette/src/ui/layout/AppShell.tsx
