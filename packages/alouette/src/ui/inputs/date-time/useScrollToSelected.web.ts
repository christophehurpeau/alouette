import {
  type ComponentRef,
  useEffectEvent,
  useLayoutEffect,
  useRef,
} from "react";
import type { ScrollView as RNScrollView } from "react-native";
import { type SelectedRow, selectedRowOffset } from "./selectedRowOffset";
import type { ScrollToSelectedProps } from "./useScrollToSelected";

/** react-native-web's `ScrollView` ignores `contentOffset`. */
export function useScrollToSelected(
  selectedRow: SelectedRow,
): ScrollToSelectedProps {
  const ref = useRef<ComponentRef<typeof RNScrollView>>(null);
  const scrollToSelected = useEffectEvent(() => {
    ref.current?.scrollTo({
      y: selectedRowOffset(selectedRow),
      animated: false,
    });
  });
  useLayoutEffect(() => {
    scrollToSelected();
  }, []);
  return { ref };
}
