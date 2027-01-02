---
name: alouette-markdown
description: >
  Show a markdown text with the separate alouette-markdown package, on web and
  native: Markdown, for a message, a note, a readme or an answer a model is still
  writing, with its links, images, tasks and code under the app's control, and
  getMarkdownText, its words without the markup. Load when rendering markdown, a
  chat or an assistant's message, streaming a model's output, a preview of what is
  typed, a checklist in a text, or before installing a markdown library. Writing
  markdown is alouette-editor.
sources:
  - packages/alouette-markdown/src/index.ts
  - packages/alouette-markdown/src/Markdown.tsx
  - packages/alouette-markdown/src/MarkdownContext.ts
  - packages/alouette-markdown/src/links.ts
  - packages/alouette-markdown/src/defaultMarkdownLabels.ts
  - packages/alouette-markdown/src/document/getMarkdownText.ts
  - packages/alouette-markdown/src/document/getMarkdownAddresses.ts
---

# alouette — Markdown

## Setup

`alouette-markdown` is its own package: install it beside `alouette`, and scan its
source in the app's css entry:

```css
@source "../node_modules/alouette-markdown/src/**/*.{ts,tsx}";
```

## A text

```tsx
import { Markdown } from "alouette-markdown";

<Markdown text={note.body} />;
```

- It fills its parent: give a page of text a `max-w-*`.
- `size="sm"` is for a secondary text, in a side panel or a card.
- `joinLines` is for a file wrapped at a fixed width (a readme, a changelog).
  Without it a line break is kept, as in a message.
- `headingLevel={1}` when the text is the page itself. Otherwise its `#` is an
  `<h2>`, under the title of the screen.
- `fitWidth` wraps code and tables, for a text read end to end. They scroll
  otherwise.
- HTML in the text is shown as it is written.

## A text being written

```tsx
<Markdown text={message.text} streaming={message.status === "writing"} />
```

Pass all the text received so far at each update, and turn `streaming` off at the
end: what is unfinished is drawn as what it is about to be, and only the last block
is parsed again.

## Links

Web pages open outside the app, and any other address is plain text. To open the
app's own, resolve them, and leave the others to `resolveWebLink`:

```tsx
import type { MarkdownLink } from "alouette-markdown";
import { Markdown, resolveWebLink } from "alouette-markdown";

const resolveLink = (href: string): MarkdownLink | null =>
  href.startsWith("/notes/")
    ? { href, onPress: () => router.push(href) }
    : resolveWebLink(href);

<Markdown text={text} resolveLink={resolveLink} />;
```

`findLinks` adds those which are not written as links, such as `#12`: it returns
their place in the text and an address, which goes through `resolveLink`.

`resolveLink` receives every kind of address (`queue.ts:12`, `obsidian://…`), those
of scripts aside. Return as `href` only the kinds the app knows: the text may come
from anyone.

## Images

None is loaded by default, each one is a link: an image tells its host who reads the
text, and a model can be made to write one that carries data out. Say which ones
are safe, and from where:

```tsx
const resolveImage = (src: string): string | null =>
  src.startsWith("attachments/") ? `${apiUrl}/${src}` : null;

<Markdown text={text} resolveImage={resolveImage} />;
```

## Tasks

The boxes of `- [ ]` are read only until `onTaskToggle`, called with the whole
text changed:

```tsx
<Markdown text={body} onTaskToggle={setBody} />
```

## Code

`highlightCode` of `alouette-editor` (web only) gives the colors of its editors, once
its stylesheet is imported (alouette-editor/SKILL.md):

```tsx
import { highlightCode } from "alouette-editor";

<Markdown text={text} highlightCode={highlightCode} />;
```

`renderCodeBlock` draws some blocks in another way (a diagram, a suggested change),
and returns `undefined` for the others.

## Without rendering

- `getMarkdownText(text)`: the words alone, for a search, a notification, a preview
  on one line. They are those `Markdown` shows: the title of a code block or its
  language, the address of an image without a text.
- `getMarkdownAddresses(text)`: its `links`, `images` and `codes`, for the files a
  note uses or the pages that lead to it.

## Common Mistakes

### HIGH A function declared in the render

Wrong:

```tsx
<Markdown text={text} resolveLink={(href) => openNote(href)} />
```

Correct:

```tsx
const resolveLink = useCallback(
  (href: string) => ({ onPress: () => openNote(href) }),
  [openNote],
);

<Markdown text={text} resolveLink={resolveLink} />;
```

A new function draws the whole text again, at each word of a text being written.
`onTaskToggle` alone can be declared in place.

See also: alouette-editor/SKILL.md (writing markdown), alouette-data/SKILL.md (a
`CodeBlock` or a quote outside of a text).
