# Pressable surfaces — PressableBox and PressableListItem

## PressableListItem

`actions` pins buttons to the row's bottom end; each is a nested pressable that
takes its own press (the row's `onPress` does not fire), so give each its own
handler. On web a `role="button"` row is a `<button>`, so actions nest a button
in a button: pass `role="listitem"` (inside a `role="list"`) or `"menuitem"` for
valid markup. `href` makes the row a real link: only on a row with no `actions`
and no link in its children, which would nest inside the anchor.

```tsx
<PressableListItem
  aria-label="Open Add dark mode"
  actions={<Button size="sm" text="Merge" onPress={merge} />}
  onPress={open}
>
  <Text className="font-body-bold">Add dark mode</Text>
</PressableListItem>
```

## PressableBox

It carries `group`, so a child can style itself from the pressable's state
(`group-hover:`, `group-active:`). It forwards its `ref`, as `Button` and
`IconButton` do, so it can anchor a `Popover` or a `Menu`.

`href` makes it a real link on web, with the `link` role. Native ignores it and
routes from `onPress`; expo Router's `<Link asChild>` injects both.

```tsx
<PressableBox href="/login">
  <Text>Log in</Text>
</PressableBox>
```

The keyboard focus ring is built in. Pass `withFocusVisibleOutline="inset"` when
the parent clips (a `surface` is `overflow-hidden`), and `raised={false}` for a
segment of a group that casts one shadow.
