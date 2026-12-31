import type { ReactNode } from "react";
import {
  SafeAreaScope,
  allSafeAreaEdges,
} from "../../core/SafeAreaEdgesContext";
import { twMerge } from "../../core/twMerge";
import type { FlatListProps } from "../primitives/FlatList";
import { View } from "../primitives/View";
import {
  hasChrome,
  headerConsumedEdges,
  useHeaderOwnsTopInset,
} from "./screenChrome";

export interface ScreenListSlotsProps {
  /**
   * Top chrome scrolled with the list — typically an `AppHeader`. It owns the
   * top safe-area inset (unless a `SafeAreaScope` declares a native header over
   * the screen, which the list then clears), and the frame takes the `bar`
   * header's ground, so a pull past the top goes on showing the bar. It sits
   * in the content container like any list header, so that container stays
   * unpadded and unboxed: the rows carry their own column (`page-container`).
   */
  header?: ReactNode;
  /**
   * Bottom chrome closing the scrolled list — a `contentinfo` bar, kept at the
   * bottom of the screen when the rows are too few to reach it.
   */
  footer?: ReactNode;
}

export type ScreenListSlotsResult = Pick<
  FlatListProps<unknown>,
  | "CellRendererComponent"
  | "ListFooterComponent"
  | "ListFooterComponentClassName"
  | "ListFooterComponentStyle"
  | "ListHeaderComponent"
  | "ListHeaderComponentClassName"
  | "ListHeaderComponentStyle"
  | "renderScrollComponent"
>;

export interface ScreenListSlotsParams
  extends ScreenListSlotsProps, ScreenListSlotsResult {
  /**
   * Whether the screen passes a slot at all, even one rendering nothing for
   * now: what the web wraps the rows in must not depend on its content, or a
   * slot coming and going would remount them.
   */
  hasSlots: boolean;
}

interface ScreenListChromeProps {
  children: ReactNode;
}

/** The `header` slot, which pads the top inset when it owns it. */
export function ScreenListHeaderChrome({
  children,
}: ScreenListChromeProps): ReactNode {
  const headerOwnsTopInset = useHeaderOwnsTopInset(hasChrome(children));
  if (!hasChrome(children)) return null;
  return (
    <SafeAreaScope consumedEdges={headerConsumedEdges(headerOwnsTopInset)}>
      {children}
    </SafeAreaScope>
  );
}

interface ScreenListFooterChromeProps extends ScreenListChromeProps {
  className?: string;
}

/** The `footer` slot, at the bottom of what the rows leave. */
export function ScreenListFooterChrome({
  children,
  className,
}: ScreenListFooterChromeProps): ReactNode {
  if (!hasChrome(children)) return null;
  return (
    <View className={twMerge("mt-auto", className)}>
      <SafeAreaScope consumedEdges={allSafeAreaEdges}>{children}</SafeAreaScope>
    </View>
  );
}
