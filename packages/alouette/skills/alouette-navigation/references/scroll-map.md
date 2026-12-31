# Scroll map

`total`, `start` and `size` share one unit, whichever you like as long as each unit
takes the same height in the content: lines of a diff, rows of a table. Where
heights differ (wrapped lines, collapsed files), use measured pixels instead.
`start` counts from 0, and `size` defaults to 1.

## The window scrolls

`contentId` is the element the map stands for, not what scrolls: a title above it
or a footer below it is left out. Keep the map in view, with a height of its own:

```tsx
<View className="flex-row gap-m p-l">
  <View className="shrink grow basis-0">
    <View id="diff">{lines}</View>
  </View>
  <ScrollMap
    aria-label="Changes"
    contentId="diff"
    total={lineCount}
    className="web:sticky web:top-l web:h-[calc(100dvh-48px)]"
  >
    {marks}
  </ScrollMap>
</View>
```

## Native

Native follows no scroll: give the visible part, and scroll from `onScrollTo`. Web
ignores the three props, so no platform check is needed. Without animation, or the
content lags behind the finger.

```tsx
<ScrollMap
  aria-label="Changes"
  contentId="diff"
  total={lineCount}
  visibleStart={scrollTop / lineHeight}
  visibleSize={viewportHeight / lineHeight}
  onScrollTo={(start) =>
    scrollViewRef.current?.scrollTo({ y: start * lineHeight, animated: false })
  }
>
  {marks}
</ScrollMap>
```

## What it does not replace

The marks are for the eye: a screen reader hears a scrollbar and its name. Say what
changed in the content itself (a count, a `+` on the line), and offer "next change"
buttons when going through the marks one by one matters.
