---
name: alouette-editor
description: >
  Edit markdown or code with the separate alouette-editor package (CodeMirror,
  web only: native gets a plain TextArea): MarkdownEditor, CodeEditor,
  EditableFile for one file and its save, highlightCode for a rendered block.
  Load when adding a markdown or code editor, a file or config editing screen,
  a comment box with markdown, line numbers, syntax highlighting, comments
  anchored to a text, or a diff.
sources:
  - packages/alouette-editor/src/index.ts
  - packages/alouette-editor/src/editor.shared.ts
  - packages/alouette-editor/src/MarkdownEditor.shared.ts
  - packages/alouette-editor/src/MarkdownEditor.web.tsx
  - packages/alouette-editor/src/CodeEditor.shared.ts
  - packages/alouette-editor/src/CodeEditor.web.tsx
  - packages/alouette-editor/src/useCodeMirror.tsx
  - packages/alouette-editor/src/EditableFile.tsx
  - packages/alouette-editor/src/EditableFileNotice.tsx
  - packages/alouette-editor/src/useEditorAnnotations.tsx
  - packages/alouette-editor/src/highlightCode.shared.ts
  - packages/alouette-editor/src/highlightCode.web.ts
  - packages/alouette-editor/src/editor.css
  - packages/alouette-editor/src/editor-colors.css
---

# alouette — Markdown and code editors

## Setup

`alouette-editor` is its own package: install it beside `alouette`. Its
stylesheet and its source globs go in the app's css entry; without the first the
editor is an unstyled CodeMirror, without the second its toolbar loses its
layout.

```css
@import "alouette/global.css";
@import "alouette-editor/editor.css";

@source "../node_modules/alouette/src/**/*.{ts,tsx,js}";
@source "../node_modules/alouette-editor/src/**/*.{ts,tsx}";
```

## Pick the component

| The user edits                                          | Use                                     |
| ------------------------------------------------------- | --------------------------------------- |
| a comment, a description                                | `MarkdownEditor compact`                |
| a markdown document held in the app's own form or state | `MarkdownEditor`                        |
| code, a config, or raw markdown without the styling     | `CodeEditor`                            |
| one file, saved on its own, that may change elsewhere   | `EditableFile`                          |
| nothing: a code block is shown                          | `CodeBlock`, `highlightCode`            |
| nothing: a markdown text is shown                       | `Markdown` (alouette-markdown/SKILL.md) |

## Controlled value

```tsx
<MarkdownEditor
  compact
  aria-label="Comment"
  value={comment}
  onChange={setComment}
/>
```

`onChange` reports typing only: a `value` changed by the app is not reported back.

## In a form

Wire `FormField`'s render params as on any field:

```tsx
<FormField
  control={control}
  name="description"
  label="Description"
  render={({ field, labelId, describedBy, invalid, required }) => (
    <MarkdownEditor
      {...field}
      compact
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-required={required}
      invalid={invalid}
    />
  )}
/>
```

`readOnly` is for a text to read, select and annotate; `disabled` for a field
that cannot be used now.

## Height

An editor grows with its content and the page scrolls. For an editor that is the
screen's main content, `fill` takes the parent's height and scrolls inside: the
parent must have a bounded height (`min-h-0 flex-1` in a column).

## A file and its save

```tsx
<EditableFile
  fill
  lineNumbers
  aria-label={path}
  path={path}
  language={codeLanguageOfPath(path)}
  source={file.content}
  errorToMessage={errorToMessage}
  expectedSaveDurationMs={100}
  onSave={async (content, expected) => {
    const result = await saveFile(path, content, expected);
    return result.changed
      ? { status: "conflict", source: result.current }
      : { status: "saved", source: content, warnings: [] };
  }}
/>
```

`onSave` receives the text to write and the text it is meant to replace
(`expected`). Compare `expected` with what is stored, on the server, and answer
`conflict` when they differ: it is what keeps a save from overwriting someone
else's. Answer `invalid` for a refusal the user can fix; throw for a failure,
worded by `errorToMessage`.

On a conflict the editor shows what the file holds now against the draft, and
the notice offers to keep the edits or to discard them.

### Before the page closes

`onDirtyChange` tells a host that closing would lose something: a draft the file
does not hold, or a conflict to resolve. Give each file its own `key`: a new
`source` keeps the draft.

```tsx
<EditableFile key={path} {...fileProps} onDirtyChange={setUnsaved} />
```

It is called on a change only, starting from `false`, and with `false` when an
unsaved file unmounts. With several files, keep one value per file.

## Two versions compared

`compareTo` is another version of the text. The editor marks in place the lines
only that version has (−) and those only `value` has (+), and folds the rest. It
stays editable. `EditableFile` sets it during a conflict.

```tsx
<CodeEditor
  readOnly
  aria-label="Changes"
  language="json"
  value={proposed}
  compareTo={current}
/>
```

## Comments anchored to the text

`highlights` marks passages by offsets in `value`, and
`renderSelectionAction` draws an action under a selection:

```tsx
<MarkdownEditor
  readOnly
  aria-label="Plan"
  value={plan}
  highlights={comments.map(({ id, from, to }) => ({ id, from, to }))}
  activeHighlightId={activeId}
  onHighlightPress={setActiveId}
  renderSelectionAction={({ from, to }) => (
    <Button size="sm" text="Comment" onPress={() => addComment(from, to)} />
  )}
/>
```

In an editable editor, typing moves the passages: store what
`onHighlightsChange` reports.

## An action of the app in the toolbar

`renderToolbarActions` adds buttons at the end of `MarkdownEditor`'s toolbar.
`insertBlock` puts a text on lines of its own at the cursor, undone in one step:

````tsx
<MarkdownEditor
  compact
  aria-label="Comment"
  value={comment}
  onChange={setComment}
  renderToolbarActions={({ disabled, insertBlock }) => (
    <TooltipIconButton
      icon={<PlusMinusRegularIcon />}
      aria-label="Suggest a change"
      disabled={disabled}
      variant="soft"
      size="sm"
      onPress={() => insertBlock("```suggestion\n" + line + "\n```")}
    />
  )}
/>
````

Native has no toolbar: an action needed there is rendered beside the editor.

## Code blocks nobody edits

`highlightCode` cuts the text into tokens to render in a `CodeBlock`, in the
colors of the editors. It is `null` for a language they do not know, and on
native:

```tsx
<CodeBlock>
  {highlightCode("ts", code)?.map(({ from, text, className }) => (
    <Text key={from} className={className ?? undefined}>
      {text}
    </Text>
  )) ?? code}
</CodeBlock>
```

## Translating

`MarkdownEditor` takes `labels` for its toolbar (shortcuts are appended),
`EditableFile` takes `labels` for its actions and notices and
`markdownEditorLabels` for the toolbar. The search panel stays in English.

## Common mistakes

- **Rendering markdown with a `readOnly` `MarkdownEditor`**: it shows the source,
  markers included. It is for reviewing a text, not for displaying it formatted.
- **A custom palette without its editor colors**: tokens, alerts, links and
  highlights keep the default palette's inks. Redeclare the `--editor-*`
  variables of `alouette-editor/src/editor-colors.css` under `.light`, `.dark`
  and, in a `prefers-color-scheme: dark` media query, `.system`.
