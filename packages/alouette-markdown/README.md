<h1 align="center">
  alouette-markdown
</h1>

<p align="center">
  Markdown rendered with alouette components, on web and native
</p>

<p align="center">
  <a href="https://npmjs.org/package/alouette-markdown"><img src="https://img.shields.io/npm/v/alouette-markdown.svg?style=flat-square" alt="npm version"></a>
  <a href="https://npmjs.org/package/alouette-markdown"><img src="https://img.shields.io/npm/dw/alouette-markdown.svg?style=flat-square" alt="npm downloads"></a>
  <a href="https://npmjs.org/package/alouette-markdown"><img src="https://img.shields.io/node/v/alouette-markdown.svg?style=flat-square" alt="node version"></a>
  <a href="https://npmjs.org/package/alouette-markdown"><img src="https://img.shields.io/npm/types/alouette-markdown.svg?style=flat-square" alt="types"></a>
</p>

`Markdown` draws a markdown text with alouette's components: headings, lists and
tasks, tables, code, quotes, GitHub alerts (`> [!NOTE]`) and footnotes. It also
draws a text which is still being written, such as the answer of a model, without
showing its unfinished markup.

The text is parsed by [`@tanstack/markdown`](https://github.com/TanStack/markdown).

## Setup

The app already runs [alouette](https://npmjs.org/package/alouette).

```bash
npm install alouette-markdown
```

In the app's `global.css`, have Tailwind scan the package's source:

```css
@source '../node_modules/alouette-markdown/src';
```

## Usage

```tsx
import { Markdown } from "alouette-markdown";

<Markdown text={note} />;
<Markdown text={answer} streaming={isWriting} />;
```

The functions passed as props are best declared outside of the component, or
memoized: the whole text is drawn again when one changes.

### What a text can do

Nothing by itself. HTML is shown as it is written, and the app decides the rest:

- `resolveLink` says what an address opens. By default, web pages open outside the
  app and any other address is plain text.
- `findLinks` finds links that are not written as such, such as the reference of an
  issue.
- `resolveImage` says where an image is loaded from. By default none is, and each
  one is a link.
- `onTaskToggle` makes the boxes of the tasks pressable, and receives the whole text
  changed.

### How it looks

- `size="sm"` for a secondary text.
- `fitWidth` wraps code and tables instead of scrolling them.
- `joinLines` makes a line break a space, for a file wrapped at a fixed width.
- `headingLevel` is the level of a `#` in the page, 2 by default.
- `highlightCode` colors the code: `highlightCode` of
  [alouette-editor](https://npmjs.org/package/alouette-editor) has this signature.
- `renderCodeBlock` draws some code blocks in another way.
- `labels` translates the titles of the alerts, in English by default.

### Without rendering

`getMarkdownText` gives the words of a text without its markup, and
`getMarkdownAddresses` its links, its images and its inline codes.

### What is not read

The parser covers the markdown of messages and documentation, not all of
CommonMark. Text underlined with `===` or `---` is no heading, indented text is no
code block, and entities (`&amp;`) are shown as they are written.
