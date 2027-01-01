import type { TextProps } from "alouette";
import { Text } from "alouette";
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { Platform } from "react-native";
import type { TextProps as WebTextProps } from "react-native-web";
import { LinkTarget } from "./LinkTarget";
import type { MarkdownLink } from "./links";

interface LinkSpanProps extends TextProps {
  href?: string;
}

function LinkSpan({ href, onPress, ...props }: LinkSpanProps): ReactNode {
  // Untyped by react-native's Text, forwarded by react-native-web. Without an
  // href there is no `<a>`: the keyboard is handled here. A link is activated
  // by Enter, never by Space.
  const webProps: Pick<WebTextProps, "focusable" | "href" | "onKeyDown"> =
    href === undefined && Platform.OS === "web"
      ? {
          focusable: true,
          onKeyDown: (event) => {
            if (event.key === "Enter") {
              onPress?.(event as unknown as GestureResponderEvent);
            }
          },
        }
      : { href };
  return (
    <Text
      accent="info"
      role="link"
      className="rounded-xs text-interactive-pressable underline web:transition-[color] web:duration-fast web:ease-standard web:hover:text-interactive-hover web:focus-visible:focus-ring web:active:text-interactive-active"
      onPress={onPress}
      {...props}
      {...webProps}
    />
  );
}

export interface InlineLinkProps {
  link: MarkdownLink;
  children: ReactNode;
}

/**
 * A link in a text, in the font of what surrounds it (a heading, a bold text).
 * alouette's `LinkText` sets its own, and is a box on web, in which a long
 * address does not wrap as the text around does.
 */
export function InlineLink({ link, children }: InlineLinkProps): ReactNode {
  return (
    <LinkTarget as={LinkSpan} link={link}>
      {children}
    </LinkTarget>
  );
}
