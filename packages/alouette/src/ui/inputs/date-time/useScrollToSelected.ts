import { type ComponentRef, type Ref, useState } from "react";
import type { ScrollView as RNScrollView } from "react-native";
import type { ScrollViewProps } from "../../primitives/ScrollView";
import { type SelectedRow, selectedRowOffset } from "./selectedRowOffset";

export interface ScrollToSelectedProps extends Pick<
  ScrollViewProps,
  "contentOffset"
> {
  ref?: Ref<ComponentRef<typeof RNScrollView>>;
}

/** Opens a list on its selected row, without following it afterwards. */
export function useScrollToSelected(
  selectedRow: SelectedRow,
): ScrollToSelectedProps {
  // oxlint-disable-next-line react/hook-use-state -- the offset of the first render, never set again
  const [contentOffset] = useState(() => ({
    x: 0,
    y: selectedRowOffset(selectedRow),
  }));
  return { contentOffset };
}
