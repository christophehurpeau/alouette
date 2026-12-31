import type { ReactNode } from "react";
import type { VariantProps } from "tailwind-variants";
import {
  type SafeAreaEdge,
  useConsumedSafeAreaEdges,
} from "../../core/SafeAreaEdgesContext";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { useScreenSafeAreaPadding } from "../../core/useScreenSafeAreaPadding";
import type { SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { TruncatedText } from "../primitives/TruncatedText";
import { View } from "../primitives/View";
import { PressableBox, type PressableBoxProps } from "./PressableBox";

// Two layers, since the safe area is an inline padding: on the same one, an
// inset would replace the offset's padding class. The offset is a padding rather
// than a margin of the button, whose `max-w-full` would not count it: a long
// text would reach past the screen instead of being cut.
const floatingActionButtonVariants = tv({
  slots: {
    layer: "absolute inset-x-0 bottom-0",
    offset: "p-m",
    frame: "max-w-full flex-row flex-center rounded-full min-h-control-lg",
    label: "font-body-bold text-base text-on-accent shrink",
  },
  variants: {
    placement: {
      "bottom-end": { offset: "items-end" },
      "bottom-center": { offset: "items-center" },
    },
    extended: {
      true: { frame: "px-l gap-xs" },
      false: { frame: "w-control-lg" },
    },
    // A forced press keeps PressableBox's lowered shadow, as a real one does
    // through `active:`.
    lifted: { true: { frame: "shadow-l" }, false: {} },
  },
  defaultVariants: { placement: "bottom-end" },
});

const iconSize = 24;

const floatingEdges: readonly SafeAreaEdge[] = ["bottom", "left", "right"];

interface FloatingActionButtonBaseProps extends Omit<
  PressableBoxProps,
  | "aria-label"
  | "children"
  | "disabled"
  | "pending"
  | "raised"
  | "settled"
  | "style"
  | "variant"
> {
  icon: SVGIconElement;
  /** Replaces `icon` while the button is hovered, focused or pressed. */
  activeIcon?: SVGIconElement;
  /** `bottom-end` follows the writing direction. */
  placement?: VariantProps<typeof floatingActionButtonVariants>["placement"];
  /** Styles the button itself: `md:hidden` leaves it to the small screens. */
  className?: string;
}

export interface FloatingActionButtonIconOnlyProps extends FloatingActionButtonBaseProps {
  text?: undefined;
  "aria-label": string;
}

export interface FloatingActionButtonExtendedProps extends FloatingActionButtonBaseProps {
  /** One or two words, on one line: a longer text is cut. */
  text: string;
  "aria-label"?: string;
}

export type FloatingActionButtonProps =
  | FloatingActionButtonExtendedProps
  | FloatingActionButtonIconOnlyProps;

/**
 * The one primary action of a screen, floating over its scrolled content.
 *
 * Render it after the scroll container, in the view holding both: it sits at
 * the bottom of that view, so a bar laid out below the view stays clear, and it
 * comes after the content in the tab order. It also clears the bottom and side
 * safe-area insets, except those an ancestor `SafeAreaScope` declares consumed.
 *
 * The content ends with a `<View className="h-control-floating" />`, which lets
 * its last row scroll out from under the button.
 */
export function FloatingActionButton({
  icon,
  activeIcon,
  text,
  placement,
  accent: accentProp,
  className,
  forceStyle,
  ...pressableProps
}: FloatingActionButtonProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const consumedEdges = useConsumedSafeAreaEdges();
  const safeAreaPadding = useScreenSafeAreaPadding(
    floatingEdges.filter((edge) => !consumedEdges.includes(edge)),
  );
  const styles = floatingActionButtonVariants({
    placement,
    extended: text !== undefined,
    lifted: forceStyle !== "press",
  });

  return (
    <View
      // The layers span the width: only the button takes the presses.
      pointerEvents="box-none"
      className={styles.layer()}
      style={safeAreaPadding}
    >
      <View pointerEvents="box-none" className={styles.offset()}>
        <PressableBox
          accent={accent}
          variant="filled"
          forceStyle={forceStyle}
          className={styles.frame({ className })}
          {...pressableProps}
        >
          <InteractiveIcon
            icon={icon}
            activeIcon={activeIcon}
            // A pinned state in a story has to swap the glyph too, the CSS
            // hover/focus/press the swap listens on never firing there.
            active={forceStyle !== undefined}
            className="text-on-accent"
            size={iconSize}
          />
          {text === undefined ? null : (
            <TruncatedText truncation="end" className={styles.label()}>
              {text}
            </TruncatedText>
          )}
        </PressableBox>
      </View>
    </View>
  );
}
