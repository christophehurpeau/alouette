# FloatingActionButton: the one action of a phone screen

The action a screen is about (compose a message, add an item), floating over the
bottom corner of its scrolled content. One per screen, never one per card or per
section. For several actions, a header button opens a `Menu`
(alouette-menus/SKILL.md).

```tsx
import { FloatingActionButton, ScreenScrollView, View } from "alouette";
import { PencilSimpleRegularIcon } from "alouette-icons/phosphor-icons/PencilSimple";

<View className="flex-1">
  <ScreenScrollView
    className="web:scroll-pb-control-floating"
    contentContainerClassName="p-m gap-xs"
  >
    {messages}
    <View className="h-control-floating" />
  </ScreenScrollView>
  <FloatingActionButton
    icon={<PencilSimpleRegularIcon />}
    aria-label="New message"
    onPress={compose}
  />
</View>;
```

Without a `text`, `aria-label` is required. With one (`text="Write"`), one or two
words: a longer text is cut. Prefer it when the glyph alone does not say what the
button does. `placement="bottom-center"` centers it, `accent` is the one of the
nearest scope, `href` makes it a link.

## Where it goes

- **After** the scroll container, never inside it: there it would scroll away. The
  `flex-1` view holds both, and nothing else.
- A bottom bar (a `NavBar`) is laid out below that view, so the button sits above
  it. When the bar pads the bottom safe-area inset itself, a
  `<SafeAreaScope consumedEdges={["bottom"]}>` around the view tells the button
  and the scroll container (alouette-layout/SKILL.md).
- Under an `AppLayout`, which is the scroll container, the button goes beside the
  `AppLayout`, not in the screen inside it.

## The room under the last row

`h-control-floating` is the height the button takes. Without that last element, the
end of the list stays under the button. A list takes it as its footer:

```tsx
<ScreenFlatList
  className="web:scroll-pb-control-floating"
  ListFooterComponent={<View className="h-control-floating" />}
  …
/>
```

Never `pb-control-floating` on the `contentContainerClassName` of a `Screen*`
container: on a phone, the safe-area padding replaces it.

`web:scroll-pb-control-floating` keeps a row reached with the keyboard from
stopping under the button.

## Wide screens

From `md` on, the action is a `Button` beside the page's title, and the floating
one is hidden:

```tsx
<Button className="hidden md:flex" text="New message" onPress={compose} />
<FloatingActionButton className="md:hidden" … />
```

There is no `disabled` nor `loading` state: leave the button out while its action
is not available. An action that takes time and can fail shows its result in the
screen it opens, or is an `ActionButton` in the page.
