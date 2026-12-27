import {
  type ComponentRef,
  type FocusEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from "react";
import type { Text as RNText } from "react-native";
import { createInertCopy } from "../containers/createInertCopy";
import { Paragraph } from "../primitives/Text";
import { View } from "../primitives/View";
import type { ClampedParagraphProps } from "./ClampedParagraph.shared";

// Compares the whole height with the clamped one on a copy: the text on screen
// may be expanded, and clamping it for the time of a measure would move the
// scroll of a page read to its end. Not `scrollHeight` against `clientHeight`
// either, which an inline box taller than its line (`Code`) sets apart on a
// text that fits.
function overflowsClamp(element: HTMLElement, numberOfLines: number): boolean {
  const { node: copy } = createInertCopy(element);
  copy.style.position = "absolute";
  copy.style.visibility = "hidden";
  // Not `offsetWidth`, which is rounded: a line could wrap differently.
  copy.style.width = getComputedStyle(element).width;
  if (numberOfLines === 1) {
    // react-native-web keeps a single line from wrapping at all.
    copy.style.whiteSpace = "pre-wrap";
    copy.style.overflowWrap = "break-word";
  }
  copy.style.display = "block";
  element.after(copy);
  const wholeHeight = copy.offsetHeight;
  copy.style.display = "-webkit-box";
  copy.style.overflow = "hidden";
  copy.style.setProperty("-webkit-box-orient", "vertical");
  copy.style.setProperty("-webkit-line-clamp", String(numberOfLines));
  const clampedHeight = copy.offsetHeight;
  copy.remove();
  return wholeHeight > clampedHeight;
}

export function ClampedParagraph({
  id,
  className,
  children,
  numberOfLines,
  expanded,
  onOverflowChange,
  onExpandRequest,
  collapsePressedRef,
}: ClampedParagraphProps): ReactNode {
  const ref = useRef<ComponentRef<typeof RNText>>(null);

  // Before the paint, so the control never shows under a text that fits.
  useLayoutEffect(() => {
    const element = ref.current as HTMLElement | null;
    if (!element) return undefined;
    let measuredWidth: number | undefined;
    const measure = (): void => {
      measuredWidth = element.getBoundingClientRect().width;
      onOverflowChange(overflowsClamp(element, numberOfLines));
    };
    measure();
    const observer = new ResizeObserver(() => {
      // Expanding and collapsing change the height alone.
      if (element.getBoundingClientRect().width !== measuredWidth) measure();
    });
    observer.observe(element);
    // A web font arriving adds lines without resizing a clamped text.
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [children, className, numberOfLines, onOverflowChange]);

  // Collapsing a text taller than the screen from its end would leave the
  // reader, and the focused button, further down the page.
  useLayoutEffect(() => {
    if (!expanded && collapsePressedRef.current) {
      (ref.current as HTMLElement | null)?.scrollIntoView({ block: "nearest" });
    }
    collapsePressedRef.current = false;
  }, [expanded, collapsePressedRef]);

  // Untyped by react-native's Text, forwarded by react-native-web.
  const webProps = {
    onFocus: (event: FocusEvent<HTMLElement>) => {
      const cut = event.currentTarget.getBoundingClientRect().bottom;
      if (!expanded && event.target.getBoundingClientRect().top >= cut) {
        onExpandRequest();
      }
    },
  };

  return (
    // Positions the copy measured beside the text.
    <View>
      <Paragraph
        ref={ref}
        id={id}
        className={className}
        numberOfLines={expanded ? undefined : numberOfLines}
        {...webProps}
      >
        {children}
      </Paragraph>
    </View>
  );
}
