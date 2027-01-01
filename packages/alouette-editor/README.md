<h1 align="center">
  alouette-editor
</h1>

<p align="center">
  Markdown and code editors for alouette, on CodeMirror
</p>

<p align="center">
  <a href="https://npmjs.org/package/alouette-editor"><img src="https://img.shields.io/npm/v/alouette-editor.svg?style=flat-square" alt="npm version"></a>
  <a href="https://npmjs.org/package/alouette-editor"><img src="https://img.shields.io/npm/dw/alouette-editor.svg?style=flat-square" alt="npm downloads"></a>
  <a href="https://npmjs.org/package/alouette-editor"><img src="https://img.shields.io/node/v/alouette-editor.svg?style=flat-square" alt="node version"></a>
  <a href="https://npmjs.org/package/alouette-editor"><img src="https://img.shields.io/npm/types/alouette-editor.svg?style=flat-square" alt="types"></a>
</p>

- `MarkdownEditor` edits markdown as the text it is, styled in place with every
  marker left visible, under a formatting toolbar.
- `CodeEditor` edits code: css, html, javascript, json, jsx, markdown, tsx,
  typescript, yaml, or plain text.
- `EditableFile` edits one file with either of them, and tells the outcome of a
  save: refused, saved with warnings, or changed meanwhile.
- `highlightCode` cuts a code block into tokens colored as in the editors.

CodeMirror needs a DOM: on native, the editors are a plain `TextArea` with the
same props.

## Setup

The app already runs [alouette](https://npmjs.org/package/alouette).

```bash
npm install alouette-editor
```

In the app's `global.css`, import the stylesheet after alouette's, and have
Tailwind scan the package's source:

```css
@import "alouette/global.css";
@import "alouette-editor/editor.css";

@source '../node_modules/alouette/src';
@source '../node_modules/alouette-editor/src';
```

## Usage

```tsx
import {
  CodeEditor,
  MarkdownEditor,
  codeLanguageOfPath,
} from "alouette-editor";

<MarkdownEditor aria-label="Description" value={value} onChange={setValue} />;

<CodeEditor
  lineNumbers
  aria-label={path}
  language={codeLanguageOfPath(path)}
  value={value}
  onChange={setValue}
/>;
```

Both take the props of a field (`invalid`, `disabled`, `aria-labelledby`,
`aria-describedby`, `aria-required`, `onBlur`, `ref`), so they render in a
`FormField`. Any prop can change without losing the focus, the selection or the
undo history.

`MarkdownEditor` takes `renderToolbarActions`, for the app's own buttons at the
end of its toolbar.

`MarkdownEditor` and `EditableFile` take `labels`, in English by default.

`EditableFile` takes `onDirtyChange`, for the app to ask before the page closes
on an unsaved edit.

## Colors

The code tokens, the alerts, the links and the highlights are inked from
alouette's default palette, by the `--editor-*` variables of
[`editor-colors.css`](src/editor-colors.css). An app with its own palette
redeclares them under `.light`, `.dark` and, in a `prefers-color-scheme: dark`
media query, `.system`.
