import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import { Text, type TextProps } from "../primitives/Text";
import { webTextRole } from "../primitives/webTextRole";

export type CodeProps = TextProps;

/**
 * Inline code: a mono-family fragment tinted on the highlight layer, meant to
 * sit inside a text flow (`<Paragraph>Run <Code>pnpm build</Code>
 * first.</Paragraph>`). No size class of its own: nested inside a `Text` it
 * inherits the surrounding size, so a code fragment never breaks the line
 * rhythm.
 *
 * `role="code"` renders a `<code>` element on web; native keeps a plain Text.
 */
export function Code({ className, ...props }: CodeProps): ReactNode {
  return (
    <Text
      role={webTextRole("code")}
      // Android ignores horizontal padding on a nested (inline) Text — the
      // background still reads as a code fragment there.
      className={twMerge(
        "font-mono bg-highlight rounded-xs px-xxs py-px select-auto",
        className,
      )}
      {...props}
    />
  );
}
