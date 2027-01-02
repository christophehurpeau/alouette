---
name: alouette-app-shell
description: >
  The chrome around every screen of an app: AppLayout or a per-route AppShell
  for a header, an optional rail and a footer; AppSidebarLayout for an
  application (a dashboard, a back office) navigated from a fixed sidebar;
  PeekRail for a side column that folds away; SheetWithTabs for the panels
  beside or under a screen, or a page joined to its navigation tabs; AppHeader
  with its brand, navigation, actions and session slots. Load when building an app header or top bar, a site or app shell, a
  sidebar layout, a collapsible side column, side panels or an inspector, a
  brand logo, or the sign-in button or account menu of a header.
sources:
  - packages/alouette/src/ui/layout/AppLayout.tsx
  - packages/alouette/src/ui/layout/AppShell.tsx
  - packages/alouette/src/ui/layout/AppSidebarLayout.tsx
  - packages/alouette/src/ui/layout/AppSidebar.tsx
  - packages/alouette/src/ui/layout/AppSidebarAccount.tsx
  - packages/alouette/src/ui/layout/PeekRail.tsx
  - packages/alouette/src/ui/layout/SheetWithTabs.tsx
  - packages/alouette/src/ui/layout/SheetTab.tsx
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

`AppLayout` puts a header, an optional left sidebar beside the screen, and a
footer in one scrolling page: the bar comes back by scrolling up rather than
being pinned.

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

`AppHeader` takes `brand`, `actions`, and its navigation as children. From `md` on
web the three sit on one line; below that, and on native at every width, the
navigation is on a second line (hence `stretch` on a `NavBar`).
`variant="transparent"` is for a landing hero, `contentWidth="full"` drops the
boxed width. It pads the top safe-area inset itself.

Two navigations fit in it. `HeaderNav` + `HeaderNavItem`: text destinations on the
bar itself, beside the brand (the default `navAlign="start"`). `NavBar`
(alouette-navigation/SKILL.md): a segmented control of its own, which takes
`navAlign="center"`.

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

A `badge` is read after the label ("Inbox 3"): say what it counts with `aria-label`.
The rest of `HeaderNav`: alouette-navigation/SKILL.md.

The slot components:

- `AppHeaderBrand`: give it `href` or `onPress` rather than wrapping it in a link.
- `BrandLogo`: an icon on an accent disc; `accent="neutral"` over a ground of its
  own accent, such as a `transparent` header's hero.
- `AppHeaderActions`: spaces the controls of the `actions` slot.
- `AppHeaderAccount`: the signed-in account, an avatar opening a menu of
  `MenuItem`s, where session actions belong.

Signed out, the session is an `AppHeaderSignIn`, passed straight as `actions` or
beside a secondary neutral `soft` "Sign up" inside an `AppHeaderActions`. It takes
the `Button` props (`label` in place of `text`) plus `href`, the in-app
destination; native routes from `onPress`, which expo Router's `<Link asChild>`
supplies. A destination outside the app takes an `ExternalLinkButton`
(alouette-external-links/SKILL.md) in the slot instead.

A light/dark switch goes in the same slot as a `ColorModePicker`
(alouette-inputs/SKILL.md), never two loose `IconButton`s.

A phone has room for the brand and the session only. Below `sm`:

- the picker leaves the bar (`hidden sm:flex`) for the `AppHeaderAccount` menu's
  `header` (`sm:hidden`), both bound to the one preference;
- signed out, the bar keeps the one `AppHeaderSignIn`: the picker and "Sign up"
  come back from `sm`;
- a `NavBar` of more than a few destinations is `variant="icon"` (one `NavBar` per
  breakpoint, `sm:hidden` and `hidden sm:flex`).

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

Each route brings exactly one `AppShellMain`, and places its rail **before** it,
never inside it: inside would put the navigation in the `main` landmark.

## AppSidebarLayout — an application with a sidebar

For an application rather than a site: from `sidebarBreakpoint` (`lg` by default)
the `sidebar` is fixed and the screen scrolls beside it; below it the sidebar is
hidden and `header` takes over. Crossing the breakpoint keeps the screen mounted.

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

The `AppSidebar` column and its account row, the light/dark choice with or without an
account, a long navigation under the breakpoint, and the breakpoint choice:
[references/app-sidebar-layout.md](references/app-sidebar-layout.md).

## PeekRail — a side column that folds away

The first column of a row (places, conversations, files) that has to give its
width back to the content. `collapsed`, it leaves a strip at its edge and shows
over the content on hover, or from the strip's button for keyboard and touch.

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

- The app decides `collapsed`, from the row's own width or a shortcut, never from
  a breakpoint: the window says nothing of what the other columns take.
- Render the content once, whatever the state: it stays mounted and keeps its
  scroll position.
- Not for a phone's navigation, where the strip costs too much width: that goes in
  the header (`AppSidebarLayout`).

## SheetWithTabs — the panels beside a screen

The last column of a row: what the user opens beside the screen without leaving it
(the files, the history, the details of a selection). One panel shows at a time, in
a raised sheet; pressing its tab again folds the sheet, and its tabs stay.

```tsx
const [panel, setPanel] = useState<string | null>(null);

<View className="flex-1 flex-row bg-lowered">
  <View className="my-xs ml-xs min-w-0 flex-1 rounded-sm bg-screen shadow-s">
    {screen}
  </View>
  <SheetWithTabs
    aria-label="Panels"
    value={panel}
    onValueChange={setPanel}
    className="max-w-[420px]"
    tabs={
      <>
        <SheetTab
          value="files"
          label="Files"
          icon={<FilesRegularIcon />}
          activeIcon={<FilesDuotoneIcon />}
        />
        <SheetTab
          value="notes"
          label="Notes"
          icon={<NoteRegularIcon />}
          activeIcon={<NoteDuotoneIcon />}
        />
      </>
    }
  >
    {panel === "notes" ? <Notes /> : <Files />}
  </SheetWithTabs>
</View>;
```

- The row keeps its `bg-lowered` whether the sheet is open or folded, and the screen
  is a raised panel on it: never switch a ground with `panel`.
- `null` is the folded sheet: start from it when the row has no room for a panel.
- The open sheet fills its row, so cap it with a `max-w-*`, which it ignores once
  folded. For a width known at runtime only (the user drags it), wrap the sheet in a
  `flex-row` of that width while `panel` is not `null`.
- Give each tab its duotone `activeIcon`: it fills as the tab comes out on hover, and
  stays while the tab is shown.
- Put `surface` cards straight in it, as on a screen: no `surface` around them all.
- The content stays mounted while folded, as it was when last open: `children`
  passed meanwhile show once it opens again. To keep the state of a panel when
  another one is shown, keep each of them mounted too, the others `hidden`.
- Not beside a screen on a phone, where the sheet leaves it no room: show the panel
  as a screen of its own.

`side="top"` puts the tabs in a row over the sheet (`left` is the other column),
`variant="label"` shows their text, and `navigation` makes them the links of an app
around its page:
[references/sheet-with-tabs.md](references/sheet-with-tabs.md).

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
  <View className="w-[260px]">
    <FileTree aria-label="Files" paths={paths} onSelect={openFile} />
  </View>
  <ScrollView className="flex-1">{lines}</ScrollView>
</View>
```

A root layout can switch `fill` per route without remounting the screen.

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

An account menu for a visitor buries the only call to action behind a second
press.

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

`AppLayout` is itself the scroll container and applies the safe-area insets.

A screen that is one long list is the exception that leaves the shell: a list
nested in it stops virtualizing, so that route renders a `ScreenFlatList` /
`ScreenSectionList` carrying the shell's `header` and `footer` itself
(alouette-layout/SKILL.md).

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

A shell per route remounts everything on every navigation: the scroll position and
the header state reset.
