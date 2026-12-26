import type { ReactNode } from "react";
import { SectionList, type SectionListProps } from "../primitives/SectionList";
import { hasChrome } from "./screenChrome";
import {
  type ScreenSafeAreaProps,
  useScreenContainerProps,
} from "./useScreenContainerProps";
import {
  type ScreenListSlotsProps,
  useScreenListSlots,
} from "./useScreenListSlots";

export interface ScreenSectionListProps<ItemT, SectionT>
  extends
    SectionListProps<ItemT, SectionT>,
    ScreenSafeAreaProps,
    ScreenListSlotsProps {}

/**
 * A `SectionList` filling the screen, with safe-area insets as content padding,
 * and optionally the app's `header` / `footer` scrolled with its rows.
 */
export function ScreenSectionList<ItemT, SectionT>({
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
  stickySectionHeadersEnabled,
  ...props
}: ScreenSectionListProps<ItemT, SectionT>): ReactNode {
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
  return (
    <SectionList<ItemT, SectionT>
      {...containerProps}
      {...slotProps}
      // A header leaves the top inset to the bar scrolled away with it, so a
      // section header stuck to the top would sit under the status bar.
      stickySectionHeadersEnabled={
        stickySectionHeadersEnabled ?? (withHeader ? false : undefined)
      }
      {...props}
    />
  );
}
