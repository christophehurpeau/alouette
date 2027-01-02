import { type ComponentRef, type ReactNode, type Ref, use } from "react";
import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import { twMerge } from "../../core/twMerge";
import { AccentScope } from "../containers/AccentScope";
import { TextAncestorContext, TextAncestorScope } from "./TextAncestorContext";
import { webTextRole } from "./webTextRole";

export interface TextProps extends RNTextProps {
  /**
   * Accent of this text, seen through an accent class: `<Text accent="info"
   * className="text-accent">`. Alone, it does not color the text.
   */
  accent?: Accent;
  ref?: Ref<ComponentRef<typeof RNText>>;
}

/**
 * Defaults to `font-body text-base text-sharp`, except nested in another `Text`: it then
 * inherits whatever its `className` does not set itself.
 */
export function Text({ className, accent, ...props }: TextProps): ReactNode {
  const hasTextAncestor = use(TextAncestorContext);

  if (hasTextAncestor) {
    return (
      <AccentScope accent={accent}>
        <RNText className={className} {...props} />
      </AccentScope>
    );
  }

  return (
    <AccentScope accent={accent}>
      <TextAncestorScope>
        <RNText
          className={twMerge("font-body text-base text-sharp", className)}
          {...props}
        />
      </TextAncestorScope>
    </AccentScope>
  );
}

export type ParagraphProps = TextProps;

/**
 * A block of prose: `Text` with `role="paragraph"` (a real `<p>` on web) and
 * selectable content (`select-auto`, which native Text is not by default).
 *
 * It is the wrapper for sentences, never for a single value: a URL, a code
 * fragment, a label, a stat or a heading is a `Text` (or `Code` /
 * `ExternalLinkText` / `CodeBlock`), even when it stands alone on its line.
 * Reach for `Paragraph` when the content is one or more sentences the reader
 * may want to select and copy.
 *
 * Its children are inline only: `Text`, `Code`, `ExternalLinkText`. A `<p>`
 * takes no block content, so nesting another `Paragraph` or a `View` inside one
 * is invalid DOM on web.
 */
export function Paragraph({ className, ...props }: ParagraphProps): ReactNode {
  return (
    <Text
      role={webTextRole("paragraph")}
      className={twMerge("select-auto", className)}
      {...props}
    />
  );
}
