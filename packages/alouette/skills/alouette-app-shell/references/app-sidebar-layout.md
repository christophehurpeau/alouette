# AppSidebarLayout — an application with a sidebar

`sidebarBreakpoint` is `"md" | "lg" | "xl"` (768 / 1024 / 1280px), `lg` by
default: at `md` a 280px sidebar leaves the screen under 500px, so lower it
only for a screen that holds up at that width.

```tsx
import {
  AppHeader,
  AppHeaderAccount,
  AppHeaderActions,
  AppHeaderBrand,
  AppSidebar,
  AppSidebarAccount,
  AppSidebarLayout,
  ColorModePicker,
  IconButton,
  MenuItem,
  NavBar,
  NavBarItem,
  Select,
  SidebarNav,
  Text,
  View,
} from "alouette";

<AppSidebarLayout
  aria-label="Application"
  className="h-screen"
  sidebar={
    <AppSidebar
      brand={<AppHeaderBrand href="/" title="Alouette" />}
      actions={<IconButton aria-label="Search" icon={…} size="sm" variant="soft" />}
      header={
        <Select
          variant="tonal"
          aria-label="Club"
          icon={<FeatherRegularIcon />}
          options={clubs}
          value={clubId}
          onValueChange={setClubId}
        />
      }
      footer={
        <AppSidebarAccount
          name={user.name}
          description={user.email}
          header={
            <View className="flex-row items-center justify-between gap-sm">
              <Text className="text-sm text-muted">Color mode</Text>
              <ColorModePicker value={preference} onValueChange={setPreference} />
            </View>
          }
        >
          <MenuItem label="Log out" accent="danger" onPress={logOut} />
        </AppSidebarAccount>
      }
    >
      <SidebarNav aria-label="Main" value={pathname} onValueChange={router.push}>
        …
      </SidebarNav>
    </AppSidebar>
  }
  header={
    <AppHeader
      brand={…}
      actions={
        <AppHeaderActions>
          <ColorModePicker value={preference} onValueChange={setPreference} />
          <AppHeaderAccount name={user.name}>…</AppHeaderAccount>
        </AppHeaderActions>
      }
    >
      <NavBar stretch aria-label="Primary" value={pathname} onValueChange={router.push}>
        …
      </NavBar>
    </AppHeader>
  }
>
  <View className="gap-l p-m md:p-l">{screen}</View>
</AppSidebarLayout>;
```

- `children` is plain content: never a `ScreenScrollView`, the layout scrolls it
  and applies the safe-area insets.
- The frame fills its parent (`flex-1`): a web root with no height of its own
  passes `className="h-screen"`.
- `header` is the navigation under the breakpoint, where the sidebar's
  destinations are out of reach, in a form fitting their number: a few in a
  `NavBar` (or an `HeaderNav`); a long navigation behind a menu button (below).
- `aria-label` names the sidebar's landmark.
- `AppSidebar` pins `brand` + `actions` and `header` at the top, `footer` at the
  bottom, and scrolls only `children`. Its width is 280px; `className` overrides
  it. Content composed into `header` lines up with the rest by being a `Select`
  or laid out as one (`px-m`, `gap-xs` after a 20px icon).
- What the navigation applies to (a team, a site) is a `Select`
  `variant="tonal"` with a leading `icon` in `header` — a pill lifted off the
  sidebar rather than a form field (alouette-inputs/SKILL.md).
- `AppSidebarAccount` is the signed-in footer row, opening its `MenuItem`s above it.
- With an account, the light/dark switch is a `ColorModePicker` in each tree: from
  the breakpoint in the `header` of the `AppSidebarAccount` menu, below it in the
  `AppHeader` actions as in `AppLayout`. Both take the same stored preference.

## The light/dark choice without an account

A `Select` `variant="tonal"` in the `header` of the `AppSidebar`. Not in the
`footer`, where its panel would open under the screen, and never a
`ColorModePicker`: its track is the very ground of the sidebar.

```tsx
<AppSidebar
  brand={brand}
  header={
    <Select
      variant="tonal"
      aria-label="Color mode"
      icon={<DesktopRegularIcon />} // the sun or the moon once chosen
      options={[
        { value: "system", label: "System" },
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ]}
      value={preference}
      onValueChange={(value) => setPreference(value as ColorModePreference)}
    />
  }
>
  {sidebarNav}
</AppSidebar>
```

## A long navigation under the breakpoint

alouette has no drawer. A menu button in the `AppHeader` shows the same `AppSidebar`
over the whole screen. Give it the `bg-lowered` ground, which `AppSidebarLayout`
paints and `AppSidebar` does not. Never put it in a `Modal`, where the current row
vanishes.

```tsx
<>
  <AppSidebarLayout
    aria-label="Application"
    className="h-screen"
    sidebar={<Sidebar />}
    header={
      <AppHeader
        brand={brand}
        actions={
          <IconButton
            variant="soft"
            icon={<ListRegularIcon />}
            aria-label="Menu"
            aria-expanded={menuOpen}
            onPress={openMenu}
          />
        }
      />
    }
  >
    {screen}
  </AppSidebarLayout>
  {menuOpen ? (
    <SafeAreaBox
      aria-modal
      role="dialog"
      aria-label="Menu"
      className="absolute inset-0 bg-lowered web:fixed lg:hidden"
    >
      {/* the same sidebar: these go to its `AppSidebar` and its `SidebarNav` */}
      <Sidebar
        className="w-full"
        actions={
          <IconButton
            variant="soft"
            icon={<XRegularIcon />}
            aria-label="Close the menu"
            onPress={closeMenu}
          />
        }
        onNavigate={closeMenu}
      />
    </SafeAreaBox>
  ) : null}
</>
```

- The prefix of `hidden` is the `sidebarBreakpoint`.
- The app does what a `Modal` would: Escape and the Android back button close the
  menu, the focus moves to its close button then back to the menu button, and the
  layout behind is `inert` on web.
- Close it on navigation, and when the window grows past the breakpoint.
