import type { ExternalOpenLinkBehavior } from "alouette";
import { ExternalLink } from "alouette";
import type { ComponentProps, FunctionComponent, ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { MarkdownLink } from "./links";

/** Another app opens it, which no browser sheet nor new tab is for. */
const otherAppBehavior: ExternalOpenLinkBehavior = {
  native: "linking",
  web: "targetSelf",
};
const webPageBehavior: ExternalOpenLinkBehavior = {
  native: "webBrowser",
  web: "targetBlank",
};

const isModifiedClick = (event: GestureResponderEvent): boolean => {
  const { metaKey, ctrlKey, shiftKey, altKey } =
    event as unknown as Partial<MouseEvent>;
  return [metaKey, ctrlKey, shiftKey, altKey].includes(true);
};

interface PressableTargetProps {
  href?: string;
  onPress?: (event: GestureResponderEvent) => void;
}

type LinkTargetProps<C extends FunctionComponent<any>> = {
  as: C;
  link: MarkdownLink;
} & Omit<ComponentProps<C>, "as" | "link" | keyof PressableTargetProps>;

/** Gives the component it renders `as` what opens a link. */
export function LinkTarget<C extends FunctionComponent<any>>({
  as,
  link: { href, onPress },
  ...props
}: LinkTargetProps<C>): ReactNode {
  const Target: FunctionComponent<PressableTargetProps> = as;
  if (onPress === undefined) {
    return (
      <ExternalLink
        as={Target}
        href={href}
        openLinkBehavior={
          /^https?:/i.test(href) ? webPageBehavior : otherAppBehavior
        }
        {...props}
      />
    );
  }
  return (
    <Target
      {...props}
      href={href}
      onPress={(event) => {
        // the browser's own: a new tab, a download
        if (href !== undefined && isModifiedClick(event)) return;
        event.preventDefault();
        onPress();
      }}
    />
  );
}
