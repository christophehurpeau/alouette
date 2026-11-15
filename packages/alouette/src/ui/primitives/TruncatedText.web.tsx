import {
  type ComponentRef,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Text as RNText } from "react-native";
import { twMerge } from "../../core/twMerge";
import { Text, type TextProps } from "./Text";
import type { TruncatedTextProps } from "./TruncatedText";
import { truncateMiddle } from "./truncateMiddle";

export type { TextTruncation, TruncatedTextProps } from "./TruncatedText";

interface MiddleTruncatedTextProps extends Omit<
  TextProps,
  "children" | "ellipsizeMode" | "numberOfLines"
> {
  children: string;
}

// A hidden probe inside the element inherits its whole typography, letter
// spacing included, which a canvas `measureText` ignores.
function measureIn(element: HTMLElement): (candidate: string) => number {
  return (candidate) => {
    const probe = document.createElement("span");
    probe.style.cssText =
      "position:absolute;visibility:hidden;white-space:pre;";
    probe.textContent = candidate;
    element.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return width;
  };
}

// CSS cuts a line at its end only, so the middle cut is computed: the text is
// shortened to the element's width, which a flex-1 or sized element sets
// independently of its content. Assistive tech reads the whole text from a
// visually hidden copy.
function MiddleTruncatedText({
  children,
  className,
  ...props
}: MiddleTruncatedTextProps): ReactNode {
  const ref = useRef<ComponentRef<typeof RNText>>(null);
  const [shown, setShown] = useState(children);

  useLayoutEffect(() => {
    const element = ref.current as HTMLElement | null;
    if (!element) return undefined;
    const measure = measureIn(element);
    const fit = (): void => {
      // Not `clientWidth`, which is rounded: a text a fraction of a pixel
      // wider than the box would pass, and CSS would cut it a second time.
      setShown(
        truncateMiddle(
          children,
          element.getBoundingClientRect().width,
          measure,
        ),
      );
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    // A web font arriving widens the text without resizing a flex-1 box.
    document.fonts.addEventListener("loadingdone", fit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [children]);

  return (
    <Text
      ref={ref}
      numberOfLines={1}
      className={twMerge(className, "min-w-0")}
      {...props}
    >
      <Text className="sr-only">{children}</Text>
      <Text aria-hidden>{shown}</Text>
    </Text>
  );
}

// react-native-web ignores `ellipsizeMode` and only cuts at the end. A line
// laid out right to left is cut at its left edge, so `start` sets `rtl` on the
// box and isolates the text inside it, which keeps its own direction (and a
// trailing ")" in place). The line is then left-aligned and laid out left to
// right: a right-to-left label is not supported.
export function TruncatedText({
  truncation,
  children,
  className,
  ...props
}: TruncatedTextProps): ReactNode {
  if (truncation === "middle") {
    return (
      <MiddleTruncatedText className={className} {...props}>
        {children}
      </MiddleTruncatedText>
    );
  }
  if (truncation === "start") {
    return (
      <Text
        numberOfLines={1}
        className={twMerge(className, "[direction:rtl] text-left")}
        {...props}
      >
        <Text className="[direction:ltr] [unicode-bidi:isolate]">
          {children}
        </Text>
      </Text>
    );
  }
  return (
    <Text
      numberOfLines={truncation === "end" ? 1 : undefined}
      // A flex item never shrinks below its longest word otherwise, which a
      // wrapping label then overflows instead of breaking.
      className={twMerge(className, "min-w-0")}
      {...props}
    >
      {children}
    </Text>
  );
}
