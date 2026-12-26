import type { ReactNode } from "react";
import { FlatList, type FlatListProps } from "../primitives/FlatList";
import { hasChrome } from "./screenChrome";
import {
  type ScreenSafeAreaProps,
  useScreenContainerProps,
} from "./useScreenContainerProps";
import {
  type ScreenListSlotsProps,
  useScreenListSlots,
} from "./useScreenListSlots";

export interface ScreenFlatListProps<ItemT>
  extends FlatListProps<ItemT>, ScreenSafeAreaProps, ScreenListSlotsProps {}

/**
 * A `FlatList` filling the screen, with safe-area insets as content padding,
 * and optionally the app's `header` / `footer` scrolled with its rows.
 */
export function ScreenFlatList<ItemT>({
  className,
  contentContainerClassName,
  contentContainerStyle,
  contentInsetAdjustmentBehavior,
  edges,
  header,
  footer,
  ListHeaderComponent,
  ListHeaderComponentClassName,
  ListHeaderComponentStyle,
  ListFooterComponent,
  ListFooterComponentClassName,
  ListFooterComponentStyle,
  ...props
}: ScreenFlatListProps<ItemT>): ReactNode {
  const withHeader = hasChrome(header);
  const containerProps = useScreenContainerProps({
    className,
    contentContainerClassName,
    contentContainerStyle,
    contentInsetAdjustmentBehavior,
    edges,
    withHeader,
  });
  const slotProps = useScreenListSlots({
    header,
    footer,
    ListHeaderComponent,
    ListHeaderComponentClassName,
    ListHeaderComponentStyle,
    ListFooterComponent,
    ListFooterComponentClassName,
    ListFooterComponentStyle,
  });
  return <FlatList<ItemT> {...containerProps} {...slotProps} {...props} />;
}
