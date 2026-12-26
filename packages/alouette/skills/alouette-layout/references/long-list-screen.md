# A long list under the app's header

A screen that is one long virtualized list cannot sit in `AppLayout` /
`AppShell`: they are a `ScrollView`, and a vertical list nested in one stops
virtualizing (and `fill` keeps it virtualized but pins the header at every
width). `ScreenFlatList` and `ScreenSectionList` take the shell's `header` and
`footer` instead, scrolled inside the list as the shell scrolls them.

```tsx
import { AppHeader, ScreenFlatList, SectionTitle, View } from "alouette";

<ScreenFlatList<Contact>
  header={<AppHeader brand={brand} />}
  footer={<Footer />}
  data={contacts}
  ListHeaderComponentClassName="page-container pt-m pb-xs"
  ListHeaderComponent={<SectionTitle>Contacts</SectionTitle>}
  ItemSeparatorComponent={RowSeparator}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => (
    <View className="page-container">
      <ContactRow {...item} />
    </View>
  )}
/>;
```

## The content container stays bare

The slots are rendered in the list's content container — a virtualized list
needs its rows to be direct children of it, so nothing can sit outside. A
`page-container` or a `p-m` in `contentContainerClassName` would therefore box
and pad the header too. The rows carry the column themselves, the gaps come
from `ItemSeparatorComponent` rather than a `gap-*`, and the screen's own list
header takes its padding through `ListHeaderComponentClassName`.

## The screen's own list header and footer

`ListHeaderComponent` / `ListFooterComponent` stay the screen's own, between
the chrome and the rows. Each sits in a view of its own carrying its
`List*ComponentClassName` / `List*ComponentStyle`, always at the same place: a
slot appearing or disappearing (`header={signedIn && <AppHeader />}`) never
remounts it, so a search field in the list header keeps its text and focus.

A slot rendering nothing — `null`, `undefined`, a boolean, `""`, an array of
those — counts as no slot: the list keeps the top inset and the screen's ground.
An element counts even if its component renders `null`, so make the condition
the slot itself.

## Safe area, grounds and the footer

- The header owns the top inset (an `AppHeader` pads it, so its ground bleeds
  under the status bar) and the list pads the other edges. On iOS the list then
  pads by hand instead of letting UIKit inset it.
- Under a transparent native header declared with a `SafeAreaScope`
  `topOverlayHeight`, that header covers the status bar: the list clears the
  overlay as it does without a slot, and the `AppHeader` below it pads nothing.
- The frame takes the `bar` header's ground, so a pull past the top goes on
  showing the bar; the content keeps the screen's ground.
- The footer stays at the bottom of a short list, and closes the scrolled list
  of a long one.
- With a `header`, `ScreenSectionList` defaults `stickySectionHeadersEnabled` to
  `false`: the top is no longer padded, so a section header stuck there would
  sit under the status bar. An explicit value still wins.

Source: packages/alouette/src/ui/layout/useScreenListSlots.tsx;
ui/layout/useScreenContainerProps.ts; ui/layout/screenChrome.ts;
ui/layout/ScreenSectionList.tsx
