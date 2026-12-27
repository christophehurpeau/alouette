# AppSidebarLayout — an application with a sidebar

For an application rather than a site: from `sidebarBreakpoint` the frame is
fixed to the viewport, the `sidebar` stands on its lowered ground, and the
screen sits in a raised `bg-screen` panel inset in it — the one scroll
container, so the sidebar never moves. Below it the sidebar is hidden and
`header` takes over, scrolling with the screen exactly as in an `AppShell`, so
phones keep the page they have. Both are one tree switched by breakpoint
classes: crossing the breakpoint keeps the screen mounted.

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

- `children` is plain content in the `main` landmark, on the screen ground, so
  a screen written for `AppLayout` renders unchanged — never a
  `ScreenScrollView` inside, which would nest a second scroll view. The layout
  applies every safe-area inset.
- The frame fills its parent (`flex-1`): a web root with no height of its own
  passes `className="h-screen"`.
- `header` is the navigation under the breakpoint, where the sidebar's
  destinations are out of reach, in a form fitting their number: a few in a
  `NavBar` (or an `HeaderNav`); a long navigation behind a menu button opening
  a drawer.
- The sidebar is a `complementary` landmark named by `aria-label`, so the brand
  and the account it holds beside the navigation are inside one.
- `AppSidebar` pins `brand` + `actions` (one row) and `header` at the top,
  `footer` at the bottom, and scrolls only `children`. Its width is 280px;
  `className` overrides it. An `AppHeaderBrand` there takes a smaller title
  (`text-lg`, `text-xl` in a header), so a product name fits beside the
  actions; one longer than the row leaves is cut to one line. The column keeps
  two axes, taken from a `Select` trigger: the 32px brand mark, the selects'
  and rows' 20px icons and the account avatar share one center, the selects'
  carets, the last action and the account caret another. Content composed into
  `header` lines up by being a `Select` or laid out as one (`px-m`, `gap-xs`
  after a 20px icon).
- What the navigation applies to (a team, a site) is a `Select`
  `variant="tonal"` with a leading `icon` in `header` — a pill lifted off the
  sidebar rather than a form field (alouette-inputs/SKILL.md).
- `AppSidebarAccount` is the signed-in footer row: avatar, name and a second
  line, opening its `MenuItem`s above it, as wide as the row.
- The light/dark switch is a `ColorModePicker` in each tree: from the
  breakpoint in the `header` of the `AppSidebarAccount` menu (the brand row has
  no room for it beside its actions), below it in the `AppHeader` actions as in
  `AppLayout` — and on a phone in the `AppHeaderAccount` menu in turn.
  Only the visible one is exposed. Both take the same stored preference, which
  the app applies by passing it to a `ScopedTheme` around the layout (alouette-theming/SKILL.md). A press in the menu's header does not
  close the menu. Keyboard users reach the picker with Shift+Tab from the first
  item, since the menu takes the focus as it opens.

Source: packages/alouette/src/ui/layout/AppSidebarLayout.tsx
