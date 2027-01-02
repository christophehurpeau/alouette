# SheetWithTabs: sides, labels and navigation

## Where the tabs stand, and their labels

`side` is `right` (the default), `left`, or `top` for a row of tabs over the sheet.
`variant="label"` shows the labels, which the default `icon` keeps for the tooltip and
screen readers; `icon` is then optional on a `SheetTab`.

```tsx
// Under the screen, in a column: folded, the row of tabs is left
<View className="flex-1 bg-lowered">
  <View className="mx-xs mt-xs min-h-0 flex-1 rounded-sm bg-screen shadow-s">
    {screen}
  </View>
  <SheetWithTabs
    aria-label="Panels"
    side="top"
    variant="label"
    value={panel}
    onValueChange={setPanel}
    className="max-h-[320px]"
    tabs={<SheetTab value="logs" label="Logs" icon={<TerminalRegularIcon />} />}
  >
    <Logs />
  </SheetWithTabs>
</View>
```

- A row of labels shrinks into the width of the sheet, and cuts them when they are too
  long: on a phone, leave out their icons, or take `variant="icon"`.
- `stretch` shares the width of a `top` row between its tabs.
- Labels down a side take the width of the longest, up to 220px: `tabsClassName` sets
  another (`w-[200px]`).
- `accent` tints the shown tab and the counts, never the content.
- A tab takes `count`, `countAccent`, `countLabel`, `activeIcon` and `activeAccent` as
  a `NavBarItem` does (alouette-navigation/SKILL.md).

## The destinations of an app around its page — `navigation`

With `navigation`, the tabs are links in a `navigation` landmark, matched by their
`href`, and the sheet holds the page. It never folds.

```tsx
<View className="flex-1 bg-lowered">
  <SheetWithTabs
    navigation
    aria-label="Main"
    side="top"
    variant="label"
    value={pathname}
    onValueChange={router.push}
    tabs={
      <>
        <SheetTab href="/inbox" label="Inbox" count={unread} />
        <SheetTab href="/reports" label="Reports" />
      </>
    }
  >
    <Slot />
  </SheetWithTabs>
</View>
```

- As on a `NavBarItem`, a tab may navigate itself: `onPress`, or expo Router's
  `<Link href="/inbox" asChild><SheetTab label="Inbox" /></Link>`.
- A `value` that is the `href` of no tab leaves them all at rest, the sheet open.
- It has to hold the page. A navigation away from it, in an `AppHeader` or an
  `AppSidebar`, is a `NavBar`, a `HeaderNav` or a `SidebarNav`.
