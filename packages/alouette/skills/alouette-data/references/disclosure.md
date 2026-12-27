# Disclosure

A caret row that shows or hides the content below it. The content mounts only while
expanded. Controlled (`expanded` + `onExpandedChange`) or not (`defaultExpanded`).

```tsx
import { Disclosure } from "alouette";

<Disclosure label="5 tools used">
  <ToolList />
</Disclosure>;
```

## The label is inline text, and names the trigger

`label` takes a string or nested `Text` / `Code` runs, which form the trigger's
accessible name.

- Never put a link or another pressable in the label: it would be an
  interactive element inside a button. A markdown renderer flattens the links
  of a `<summary>` to text.
- A label without text (an icon alone) needs `aria-label`.

## Inside running content

The default trigger is a control with a small muted label, right in a form or a
settings panel. Among paragraphs, as a markdown `<details>`, it reads as a heading
of what it hides:

```tsx
import { Code, Disclosure, Paragraph, Text } from "alouette";

<Disclosure
  guide
  size="sm"
  labelClassName="text-base text-sharp"
  label={
    <>
      <Text className="font-body-bold">Breaking change</Text> in{" "}
      <Code>parseConfig</Code>
    </>
  }
>
  <Paragraph>The options object is now required.</Paragraph>
</Disclosure>;
```

- `size="sm"` sizes the trigger to a line of text.
- `labelClassName` sets the label's type.
- `guide` draws a line down the content's leading edge, under the caret, to
  show where long or nested content ends. Leave it off when the content is a
  surface: the card's own edge already frames it.
