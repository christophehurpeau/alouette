# A long list under the app's header

A vertical list nested in `AppLayout` / `AppShell` (a `ScrollView`) stops
virtualizing, so `ScreenFlatList` and `ScreenSectionList` take the shell's `header`
and `footer` themselves.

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

The slots are rendered inside the list's content container, so a `page-container`
or a `p-m` in `contentContainerClassName` would box and pad the header too. The
rows carry the column themselves, the gaps come from `ItemSeparatorComponent`
rather than a `gap-*`, and the screen's own list header takes its padding through
`ListHeaderComponentClassName`.

## The screen's own list header and footer

`ListHeaderComponent` / `ListFooterComponent` stay the screen's own, between the
chrome and the rows. A search field there keeps its text and focus when a slot
appears or disappears.

For a conditional slot, make the condition the slot itself
(`header={signedIn && <AppHeader />}`): an element whose component renders `null`
still counts as a header, and the list then drops its top inset.

The list is then the page's `main` landmark on web, chrome apart: never wrap it, its
rows or its list header in a `role="main"`.

## Safe area and sticky headers

The `header` owns the top inset (an `AppHeader` pads it), the list pads the other
edges. With a `header`, `ScreenSectionList` defaults `stickySectionHeadersEnabled`
to `false`: a stuck section header would sit under the status bar.
