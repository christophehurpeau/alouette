import type { ReactNode } from "react";
import { FlatList, type FlatListProps } from "../primitives/FlatList";
import { hasChrome } from "./screenChrome";
import type { ScreenListSlotsProps } from "./screenListSlots.shared";
import {
  type ScreenSafeAreaProps,
  useScreenContainerProps,
} from "./useScreenContainerProps";
import { useScreenListSlots } from "./useScreenListSlots";

export interface ScreenFlatListProps<ItemT>
  extends FlatListProps<ItemT>, ScreenSafeAreaProps, ScreenListSlotsProps {}

/**
 * A `FlatList` filling the screen, with safe-area insets as content padding,
 * and optionally the app's `header` / `footer` scrolled with its rows.
 */
export function ScreenFlatList<ItemT>(
  props: ScreenFlatListProps<ItemT>,
): ReactNode {
  const {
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
    CellRendererComponent,
    renderScrollComponent,
    ...listProps
  } = props;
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
    hasSlots: "header" in props || "footer" in props,
    header,
    footer,
    ListHeaderComponent,
    ListHeaderComponentClassName,
    ListHeaderComponentStyle,
    ListFooterComponent,
    ListFooterComponentClassName,
    ListFooterComponentStyle,
    CellRendererComponent,
    renderScrollComponent,
  });
  return <FlatList<ItemT> {...containerProps} {...slotProps} {...listProps} />;
}
