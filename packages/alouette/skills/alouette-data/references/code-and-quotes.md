# Code and quotes — Code, CodeBlock, Blockquote, Citation

## Code and CodeBlock

`Code` nested in a `Text` or `Paragraph` inherits its size: never give it one.

`CodeBlock` scrolls horizontally instead of wrapping, with an optional `title` (a
file name or a language) above it.

```tsx
<CodeBlock title="theme.ts">{`export const theme = {
  accent: "brand",
};`}</CodeBlock>
```

`wrap` wraps long lines instead of scrolling them, breaking a token longer than
the line (a URL, a path). Use it for content read end to end rather than
scanned by column — a shell command in a card; keep the default scroll for
source code and program output, whose columns wrapping would misalign.

```tsx
<CodeBlock wrap title="install.sh">
  {installCommand}
</CodeBlock>
```

`variant="flat"` is for a block inside a raised surface (a `surface` card, a
`Modal`, a rendered markdown document); the default is for a block standing on the
screen. Pick it by the ground, never with a `className` override of the frame.

```tsx
<Box className="surface">
  <CodeBlock variant="flat" title="theme.ts">
    {snippet}
  </CodeBlock>
</Box>
```

## Blockquote and Citation

Use one or the other:

- `Blockquote` for a quote that is text: its `children` go into a `Paragraph`,
  so they are inline content only.
- `BlockquoteFrame` for block content (several paragraphs, a list, a
  `CodeBlock`): its `children` render as they are, sized and laid out by the
  caller. Text there needs its own `Paragraph`: a bare string throws on native.

Both take attribution in the `citation` prop as a node — normally a `Citation`.

```tsx
<Blockquote accent="brand" citation={<Citation>Le Guin</Citation>}>
  Light is the left hand of darkness.
</Blockquote>;

<BlockquoteFrame>
  <Paragraph>Run it with:</Paragraph>
  <CodeBlock>pnpm install</CodeBlock>
</BlockquoteFrame>;
```

`Citation` takes `href` to become an external link (so `openLinkBehavior` applies),
and also stands alone under any excerpt.
