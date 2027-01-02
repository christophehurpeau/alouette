import { View } from "alouette";
import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  HighlightMarkdownCode,
  MarkdownCode,
  MarkdownRendering,
  MarkdownSize,
} from "./MarkdownContext";
import { MarkdownContext } from "./MarkdownContext";
import { MarkdownPiece } from "./MarkdownPiece";
import type { MarkdownLabels } from "./defaultMarkdownLabels";
import { defaultMarkdownLabels } from "./defaultMarkdownLabels";
import { createMarkdownSplitter } from "./document/createMarkdownSplitter";
import {
  collectLinkDefinitions,
  definitionsUsedIn,
} from "./document/linkDefinitions";
import type { FindMarkdownLinks, ResolveMarkdownLink } from "./links";
import { resolveWebLink } from "./links";
import { markdownVariants } from "./markdownVariants";

const footnoteDefinition = /^ {0,3}\[\^[^\n\]]+\]:/m;

/**
 * Every function but `onTaskToggle` draws the whole text again when it changes:
 * declare it outside of the component, or memoize it.
 */
export interface MarkdownProps {
  /** The markdown to show. */
  text: string;
  /**
   * More text is coming: what is not finished is drawn as what it is about to
   * be, rather than as raw markers. A link or a footnote defined further down
   * is as it is written until then.
   */
  streaming?: boolean;
  /** `"sm"` for a secondary text: a side panel, a preview. */
  size?: MarkdownSize;
  /** Code and tables wrap, instead of scrolling with a part out of sight. */
  fitWidth?: boolean;
  /**
   * A line break in a paragraph is a space, as in a file wrapped at a fixed
   * width. Otherwise it is kept, as it was typed.
   */
  joinLines?: boolean;
  /** The level of a `#` in the page, from which those under it follow. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * What an address leads to, `null` to show its text only. Defaults to
   * `resolveWebLink`, which opens web pages outside the app and nothing else: a
   * path, an anchor or a link of the app's own is the app's to open. It is given
   * any address but that of a script, as written in the text: give back as
   * `href` only the kinds it knows.
   */
  resolveLink?: ResolveMarkdownLink;
  /**
   * The links in a text which are not written as such, web addresses aside: a
   * reference to an issue, the name of a file. They go through `resolveLink`.
   */
  findLinks?: FindMarkdownLinks;
  /**
   * Where an image is loaded from, `null` not to load it. Without it, none is
   * loaded and each one is a link: whoever wrote the text would know who reads
   * it, and when. In a heading or a table, an image is always a link.
   */
  resolveImage?: (src: string) => string | null;
  /** The colors of the code: `highlightCode` of `alouette-editor`. */
  highlightCode?: HighlightMarkdownCode;
  /** Draws a code block in another way, `undefined` to keep the default one. */
  renderCodeBlock?: (code: MarkdownCode) => ReactNode;
  /**
   * Makes the tasks of the text pressable: called with the whole text, the one
   * pressed checked or unchecked, to give back as `text`.
   */
  onTaskToggle?: (nextText: string) => void;
  /** Translates the titles of the alerts, and a task without a text. */
  labels?: Partial<MarkdownLabels>;
}

/**
 * A markdown text, drawn with alouette's components. HTML is shown as it is
 * written, and nothing in the text can run nor load anything by itself.
 */
export function Markdown({
  text,
  streaming = false,
  size = "md",
  fitWidth = false,
  joinLines = false,
  headingLevel = 2,
  resolveLink = resolveWebLink,
  findLinks,
  resolveImage,
  highlightCode,
  renderCodeBlock,
  onTaskToggle,
  labels,
}: MarkdownProps): ReactNode {
  // oxlint-disable-next-line react/hook-use-state -- a cache made once, never replaced
  const [split] = useState(createMarkdownSplitter);
  const { note, tip, important, warning, caution, task } = {
    ...defaultMarkdownLabels,
    ...labels,
  };
  const rendering = useMemo(
    (): MarkdownRendering => ({
      size,
      fitWidth,
      headingLevel,
      labels: { note, tip, important, warning, caution, task },
      resolveLink,
      findLinks,
      resolveImage,
      highlightCode,
      renderCodeBlock,
    }),
    [
      size,
      fitWidth,
      headingLevel,
      note,
      tip,
      important,
      warning,
      caution,
      task,
      resolveLink,
      findLinks,
      resolveImage,
      highlightCode,
      renderCodeBlock,
    ],
  );

  // footnotes are numbered over the whole text
  const isWhole = !streaming && footnoteDefinition.test(text);
  const { closed, tail } = isWhole ? { closed: [], tail: text } : split(text);
  const sources = [...closed, tail];
  const definitions = collectLinkDefinitions(text);

  // read at the press: a piece is not drawn again for a change in another one
  const latestRef = useRef({ sources, onTaskToggle });
  useEffect(() => {
    latestRef.current = { sources, onTaskToggle };
  });
  const changeSource = useCallback((index: number, nextSource: string) => {
    const latest = latestRef.current;
    latest.onTaskToggle?.(
      latest.sources
        .map((source, at) => (at === index ? nextSource : source))
        .join(""),
    );
  }, []);

  return (
    <MarkdownContext value={rendering}>
      <View className={markdownVariants({ size }).blocks()}>
        {sources.map((source, index) => (
          <MarkdownPiece
            key={`piece-${String(index)}`}
            index={index}
            source={source}
            definitions={definitionsUsedIn(source, definitions)}
            joinLines={joinLines}
            streaming={index === closed.length ? streaming : false}
            startsText={index === 0}
            onSourceChange={
              // the text being written would take back the change
              onTaskToggle === undefined || streaming ? undefined : changeSource
            }
          />
        ))}
      </View>
    </MarkdownContext>
  );
}
