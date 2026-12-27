import { tv } from "alouette";

/**
 * The parts around CodeMirror's own elements, which `editor.css` styles. As a
 * `field`, the frame has the border and the states of a multiline `InputText`.
 */
export const editorVariants = tv({
  slots: {
    column: "gap-xs",
    toolbar: "flex-row flex-wrap items-center gap-xxs",
    frame: "alouette-editor relative flex grow flex-col text-sharp",
  },
  variants: {
    code: { true: { frame: "alouette-editor-code" }, false: {} },
    appearance: {
      field: {
        frame: [
          "rounded-xs border bg-highlight",
          "transition-[border-color,background-color,outline-color] duration-fast ease-standard",
          "border-interactive-outlined-pressable outline-interactive-outlined-pressable",
        ],
      },
      /** `fill`: the editor is the pane, not a field in it. */
      pane: {
        column: "min-h-0 flex-1",
        toolbar: "pt-xxs pr-xs pl-xxs",
        frame: "alouette-editor-fill min-h-0 basis-0 bg-highlight",
      },
      /** Read-only: the text on the ground it is on. */
      text: { frame: "alouette-editor-text rounded-xs" },
    },
    readOnly: {
      // a field shows its focus on its border; a text has only this
      true: {
        frame:
          "has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-interactive-outlined-focus",
      },
      false: {},
    },
    disabled: { true: { frame: "text-form-disabled-text" }, false: {} },
    compact: { true: {}, false: {} },
    lineNumbers: { true: {}, false: {} },
  },
  compoundVariants: [
    {
      appearance: "field",
      disabled: false,
      class: {
        frame: [
          "hover:border-interactive-outlined-hover",
          "focus-within:border-interactive-outlined-focus",
          "focus-within:outline-1 focus-within:outline-offset-0 focus-within:outline-interactive-outlined-focus",
          "active:border-interactive-outlined-active",
        ],
      },
    },
    {
      appearance: "field",
      disabled: true,
      class: {
        frame:
          "cursor-not-allowed border-interactive-outlined-disabled bg-disabled-interactive-muted",
      },
    },
    {
      appearance: "field",
      code: false,
      compact: false,
      class: { frame: "min-h-[240px]" },
    },
    {
      appearance: "field",
      code: false,
      compact: true,
      class: { frame: "min-h-[96px]" },
    },
    { appearance: "field", code: true, class: { frame: "min-h-[160px]" } },
    // the glyphs line up with the text, which starts 56px in: the 52px gutter of
    // `alouette-editor-fill` and the 4px of the line, less the 8px between the
    // edge of a small icon button and its glyph
    {
      appearance: "pane",
      lineNumbers: true,
      class: { toolbar: "pl-[48px]" },
    },
  ],
  defaultVariants: {
    code: false,
    readOnly: false,
    disabled: false,
    compact: false,
    lineNumbers: false,
  },
});

export const editorAppearance = ({
  fill,
  readOnly,
}: {
  fill: boolean;
  readOnly: boolean;
}): "field" | "pane" | "text" => {
  if (fill) return "pane";
  return readOnly ? "text" : "field";
};
