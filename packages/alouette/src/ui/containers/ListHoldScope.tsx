import { type ReactNode, useEffect, useState } from "react";
import type { GestureResponderEvent } from "react-native";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { ListHoldContext, useListHoldStore } from "./ListHoldContext";
import {
  ListHoldNotice,
  type ListHoldScopeProps,
} from "./ListHoldScope.shared";
import { createListHoldStore } from "./listHoldStore";

export type { ListHoldScopeProps } from "./ListHoldScope.shared";

const listHoldScopeVariants = tv({
  slots: {
    root: "relative",
    // Takes no layout space, so the notice itself never pushes a row.
    slot: "absolute inset-x-0 top-0 z-10 h-0 items-center overflow-visible",
  },
});

function RootListHoldScope({
  children,
  className,
  formatNotice,
  urgentAccent,
}: ListHoldScopeProps): ReactNode {
  // oxlint-disable-next-line react/hook-use-state -- one store per scope, never replaced
  const [store] = useState(createListHoldStore);
  const styles = listHoldScopeVariants();
  useEffect(() => store.connect(), [store]);

  const onTouchEnd = (event: GestureResponderEvent): void => {
    if (event.nativeEvent.touches.length === 0) {
      store.setSource("touch", false);
    }
  };

  return (
    <ListHoldContext value={store}>
      <View
        className={styles.root({ className })}
        onTouchStart={() => {
          store.setSource("touch", true);
        }}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        // The settle guard: while rows move, the scope takes the touch
        // before any row can.
        onStartShouldSetResponderCapture={store.isSettling}
      >
        {children}
        <View className={styles.slot()} pointerEvents="box-none">
          <ListHoldNotice
            store={store}
            formatNotice={formatNotice}
            urgentAccent={urgentAccent}
          />
        </View>
      </View>
    </ListHoldContext>
  );
}

/**
 * Holds the lists inside it (`useHeldList`) while the user is about to press
 * one of their rows, so that a list fed in real time never moves under a
 * press: while a touch is in progress inside, and while an overlay opened from
 * inside is open. A notice at its top edge counts the changes waiting; they
 * apply when the hold ends, when the notice is pressed and on any gesture.
 * Rows that move swallow touches for `listHoldTimingsMs.settle`.
 *
 * A scope inside another one delegates to it: one notice per region.
 */
export function ListHoldScope(props: ListHoldScopeProps): ReactNode {
  const outer = useListHoldStore();
  if (outer) {
    return <View className={props.className}>{props.children}</View>;
  }
  return <RootListHoldScope {...props} />;
}
