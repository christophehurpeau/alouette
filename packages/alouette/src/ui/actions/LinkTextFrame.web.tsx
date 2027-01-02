import { type ReactNode, use } from "react";
import type { GestureResponderEvent } from "react-native";
import type { TextProps as WebTextProps } from "react-native-web";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { TextAncestorContext } from "../primitives/TextAncestorContext";
import { LinkTextBox, type LinkTextFrameProps } from "./LinkTextBox";
import { linkTextIconSize, linkTextVariants } from "./linkTextVariants";

function LinkTextSpan({
  text,
  icon,
  size,
  disabled,
  className,
  onPress,
  "aria-label": ariaLabel,
}: LinkTextFrameProps): ReactNode {
  const styles = linkTextVariants({ size, disabled, inline: true });
  const press = disabled ? undefined : (onPress ?? undefined);
  // Untyped by react-native's Text, forwarded by react-native-web. A link is
  // activated by Enter, never by Space.
  const webProps: Pick<WebTextProps, "focusable" | "onKeyDown"> = {
    focusable: !disabled,
    onKeyDown: (event) => {
      if (event.key === "Enter") {
        press?.(event as unknown as GestureResponderEvent);
      }
    },
  };

  return (
    <Text
      role="link"
      aria-label={ariaLabel}
      aria-disabled={disabled}
      className={styles.span({ className })}
      onPress={press}
      {...webProps}
    >
      {icon ? (
        <>
          <Icon
            icon={icon}
            size={linkTextIconSize(size)}
            className={styles.icon()}
          />{" "}
        </>
      ) : null}
      <Text className={styles.text()}>{text}</Text>
    </Text>
  );
}

/**
 * Inside a Text, a link with an `href` is a Pressable that react-native-web
 * renders as an `<a>`, valid in a text. Without one (disabled, or routed from
 * `onPress`) the Pressable would be a `<div>`, which is not, and auto-closes a
 * `<p>`: the link is then a nested Text, a `<span>`.
 */
export function LinkTextFrame(props: LinkTextFrameProps): ReactNode {
  const inline = use(TextAncestorContext);
  if (inline && props.href === undefined) return <LinkTextSpan {...props} />;
  return <LinkTextBox {...props} inline={inline} />;
}
