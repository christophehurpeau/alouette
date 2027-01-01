# Table of contents: beyond the column

## A column on a wide screen, a strip on a narrow one

Write the items once, and render the table twice: classes switch between the two,
so a prerendered page is right at any width.

```tsx
import type { ReactNode } from "react";
import {
  TableOfContents,
  TableOfContentsItem,
  type TableOfContentsProps,
  View,
} from "alouette";

function GuideContents(
  props: Omit<TableOfContentsProps, "children">,
): ReactNode {
  return (
    <TableOfContents scrollOffset={80} {...props}>
      <TableOfContentsItem value="install" label="Install" />
      <TableOfContentsItem value="usage" label="Usage" />
    </TableOfContents>
  );
}

<View className="flex-row items-start gap-xs p-l lg:gap-xl">
  <GuideContents className="hidden w-[220px] lg:flex web:sticky web:top-[88px] web:max-h-[calc(100dvh-112px)]" />
  <View className="shrink grow basis-0">{sections}</View>
  <GuideContents
    collapsed
    className="-mr-l lg:hidden web:sticky web:top-[88px]"
  />
</View>;
```

The strip is 44px wide and stands in the page's right padding (`-mr-l` cancels
it). At the left edge, pass `panelSide="right"`, or the table opens off the screen.

A mouse opens the table by hovering the strip, touch and keyboard by pressing it.

## A list taller than the screen

Cap the height (`web:max-h-[calc(100dvh-112px)]` above: the screen less the `top`
and a margin). The list scrolls inside and, on web, keeps the current section in view.
Without a cap, the last items of a sticky table stay below the screen.

## Native

Native follows no scroll and has no hash. Scroll from `onNavigate`, and set `value`
from the scroll position if the mark must follow it. No platform check: web never
calls `onNavigate`.

```tsx
<TableOfContents
  onNavigate={(id) => scrollViewRef.current?.scrollTo({ y: sectionTops[id] })}
>
  …
</TableOfContents>
```

Native has no `sticky`: keep the table in view by rendering it beside the
`ScrollView`, not inside it.

## Taking over a press on web

An item's `onPress` runs before the navigation, and `event.preventDefault()`
cancels it: the scroll, the hash and the focus are then yours.

## A heading that is not a `SectionTitle`

Give it the `id` and `focus-visible:focus-ring`: a press moves the focus to it.
