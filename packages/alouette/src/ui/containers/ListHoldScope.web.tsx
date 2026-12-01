import {
  type ComponentRef,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { ListHoldContext, useListHoldStore } from "./ListHoldContext";
import {
  ListHoldNotice,
  type ListHoldScopeProps,
} from "./ListHoldScope.shared";
import { type ListHoldStore, createListHoldStore } from "./listHoldStore";

export type { ListHoldScopeProps } from "./ListHoldScope.shared";

const listHoldScopeVariants = tv({
  slots: {
    root: "relative",
    // Takes no layout space, so the notice itself never pushes a row; sticky,
    // so it stays in view while the list scrolls.
    slot: "sticky top-0 z-10 h-0 items-center overflow-visible",
  },
});

function isFocusVisible(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  try {
    return target.matches(":focus-visible");
  } catch {
    return false;
  }
}

/**
 * Wires the hold sources and the settle guard on the scope's DOM node.
 *
 * The guard swallows `pointerdown` and `click` in the capture phase rather
 * than making the scope `inert` (which would blur the focused row) or
 * `pointer-events: none` (which fires `pointerleave` and releases the hold).
 * A click whose `pointerdown` was swallowed is swallowed too, even once
 * settled: it was aimed before the move. A keyboard activation
 * (`detail === 0`) goes through, since rows are keyed and focus stays put.
 */
function connectScopeNode(store: ListHoldStore, node: HTMLElement): () => void {
  let swallowedPointerDown = false;
  const onPointerEnter = (): void => {
    store.setSource("pointer", true);
  };
  const onPointerLeave = (): void => {
    store.setSource("pointer", false);
  };
  const onFocusIn = (event: FocusEvent): void => {
    store.setSource("focus", isFocusVisible(event.target));
  };
  const onFocusOut = (event: FocusEvent): void => {
    if (
      event.relatedTarget instanceof Node &&
      node.contains(event.relatedTarget)
    ) {
      return;
    }
    store.setSource("focus", false);
  };
  const swallow = (event: Event): void => {
    event.preventDefault();
    event.stopPropagation();
  };
  const onPointerDown = (event: Event): void => {
    swallowedPointerDown = store.isSettling();
    if (swallowedPointerDown) swallow(event);
  };
  const onMouseDown = (event: Event): void => {
    if (swallowedPointerDown) swallow(event);
  };
  const onClick = (event: MouseEvent): void => {
    const aimedBeforeMove = swallowedPointerDown;
    swallowedPointerDown = false;
    if (event.detail === 0) return;
    if (aimedBeforeMove || store.isSettling()) swallow(event);
  };

  node.addEventListener("pointerenter", onPointerEnter);
  node.addEventListener("pointerleave", onPointerLeave);
  node.addEventListener("focusin", onFocusIn);
  node.addEventListener("focusout", onFocusOut);
  node.addEventListener("pointerdown", onPointerDown, true);
  node.addEventListener("mousedown", onMouseDown, true);
  node.addEventListener("click", onClick, true);
  return () => {
    node.removeEventListener("pointerenter", onPointerEnter);
    node.removeEventListener("pointerleave", onPointerLeave);
    node.removeEventListener("focusin", onFocusIn);
    node.removeEventListener("focusout", onFocusOut);
    node.removeEventListener("pointerdown", onPointerDown, true);
    node.removeEventListener("mousedown", onMouseDown, true);
    node.removeEventListener("click", onClick, true);
    store.setSource("pointer", false);
    store.setSource("focus", false);
  };
}

function RootListHoldScope({
  children,
  className,
  formatNotice,
  urgentAccent,
}: ListHoldScopeProps): ReactNode {
  // oxlint-disable-next-line react/hook-use-state -- one store per scope, never replaced
  const [store] = useState(createListHoldStore);
  const nodeRef = useRef<HTMLElement | null>(null);
  const styles = listHoldScopeVariants();

  // A layout effect: it runs after the rows' own, so they take their first
  // position against the scope node rather than against the page.
  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return undefined;
    store.setNode(node);
    store.measureItems();
    const disconnectStore = store.connect();
    const disconnectNode = connectScopeNode(store, node);
    return () => {
      disconnectNode();
      disconnectStore();
      store.setNode(null);
    };
  }, [store]);

  return (
    <ListHoldContext value={store}>
      <View
        ref={(node: ComponentRef<typeof View> | null) => {
          nodeRef.current = node as unknown as HTMLElement | null;
        }}
        className={styles.root({ className })}
      >
        <View className={styles.slot()} pointerEvents="box-none">
          <ListHoldNotice
            store={store}
            formatNotice={formatNotice}
            urgentAccent={urgentAccent}
          />
        </View>
        {children}
      </View>
    </ListHoldContext>
  );
}

/**
 * Holds the lists inside it (`useHeldList`) while the user is about to press
 * one of their rows, so that a list fed in real time never moves under a
 * click: while the pointer is inside, while the keyboard focus is, and while
 * an overlay opened from inside is open. A notice at its top edge counts the
 * changes waiting; they apply when the hold ends, when the notice is pressed
 * and on any gesture anywhere on the page. Rows that move swallow presses for
 * `listHoldTimingsMs.settle`.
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
