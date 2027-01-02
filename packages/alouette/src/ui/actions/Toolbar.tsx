import type { ReactNode } from "react";
import type { ViewProps as RNViewProps } from "react-native";
import { tv } from "../../core/tv";
import { ScrollView } from "../primitives/ScrollView";
import { View } from "../primitives/View";
import { ToolbarContextProvider } from "./ToolbarContext";
import type { ToolbarOrientation } from "./toolbarKeys";
import { useToolbarFocus } from "./useToolbarFocus";
import { useToolbarScrollFade } from "./useToolbarScrollFade";

// The scroller clips what its content casts outside its box, so it takes 4px
// of padding for the focus ring and the shadow of the buttons, and gives them
// back as a margin: the bar still measures its controls.
const toolbarVariants = tv({
  slots: {
    frame: "",
    scroller: "grow-0 -m-xxs",
    controls: "items-center gap-xs",
  },
  variants: {
    orientation: {
      horizontal: { controls: "grow flex-row p-xxs" },
      vertical: { frame: "self-start", controls: "flex-col" },
    },
  },
});

interface ToolbarScrollerProps {
  className: string;
  contentContainerClassName: string;
  children: ReactNode;
}

function ToolbarScroller(props: ToolbarScrollerProps): ReactNode {
  const fadeProps = useToolbarScrollFade();
  return (
    <ScrollView
      horizontal
      // A tap on a control keeps the keyboard of the text it acts on.
      keyboardShouldPersistTaps="handled"
      // Firefox makes every scroller a Tab stop of its own.
      tabIndex={-1}
      {...fadeProps}
      {...props}
    />
  );
}

export interface ToolbarProps extends Omit<
  RNViewProps,
  "role" | "accessibilityRole" | "aria-label"
> {
  /** What the controls act on: "Formatting", "Selected deployments". */
  "aria-label": string;
  /**
   * Defaults to `horizontal`, which scrolls when it lacks room; a `vertical`
   * bar does not.
   */
  orientation?: ToolbarOrientation;
}

/**
 * The controls acting on one thing: the formatting of a text, the selected
 * rows of a table. On web the bar is one Tab stop, the arrow keys move between
 * its controls, and it comes back to the one last used. It draws no surface:
 * it sits on the one of what it acts on.
 *
 * Too narrow for its controls, a horizontal bar scrolls rather than wraps: a
 * second line would strand a separator at its end or its start.
 */
export function Toolbar({
  orientation = "horizontal",
  className,
  children,
  ...props
}: ToolbarProps): ReactNode {
  const toolbarRef = useToolbarFocus(orientation);
  const styles = toolbarVariants({ orientation });
  return (
    <ToolbarContextProvider value={orientation}>
      <View
        ref={toolbarRef}
        role="toolbar"
        aria-orientation={orientation}
        className={styles.frame({ className })}
        {...props}
      >
        {orientation === "vertical" ? (
          <View className={styles.controls()}>{children}</View>
        ) : (
          <ToolbarScroller
            className={styles.scroller()}
            contentContainerClassName={styles.controls()}
          >
            {children}
          </ToolbarScroller>
        )}
      </View>
    </ToolbarContextProvider>
  );
}
