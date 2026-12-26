import {
  commonmarkLanguage,
  markdown,
  markdownKeymap,
} from "@codemirror/lang-markdown";
import type { Extension } from "@codemirror/state";
import { Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { GFM } from "@lezer/markdown";
import { lineNumberGutter } from "./baseExtensions";
import { codeLanguages } from "./codeLanguages";
import { formattingKeymap } from "./commands";
import { markdownDecorations } from "./decorations";
import { emojiCompletion } from "./emojiCompletion";
import { frontmatter } from "./frontmatter";
import { headingGutter } from "./headingGutter";

/**
 * The markdown language with GFM and frontmatter. GFM has to go through
 * `markdown()`'s `extensions` option: configuring the raw parser with it is a
 * silent no-op. HTML tag completion, which `lang-html` would bring, is off:
 * this is a prose editor.
 */
export const markdownLanguage = (): Extension =>
  markdown({
    base: commonmarkLanguage,
    extensions: [GFM, frontmatter],
    codeLanguages,
    completeHTMLTags: false,
    addKeymap: false,
  });

interface MarkdownExtensionsOptions {
  /** `:shortcode:` completion */
  emoji: boolean;
  lineNumbers: boolean;
}

export const markdownExtensions = ({
  emoji,
  lineNumbers,
}: MarkdownExtensionsOptions): Extension => [
  lineNumbers ? [lineNumberGutter, headingGutter] : [],
  markdownLanguage(),
  markdownDecorations,
  emoji ? emojiCompletion : [],
  Prec.high(keymap.of(formattingKeymap)),
  keymap.of(markdownKeymap),
];
