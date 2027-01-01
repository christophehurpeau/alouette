import {
  Children,
  type ComponentRef,
  type ComponentType,
  type ReactElement,
  type ReactNode,
  type Ref,
  cloneElement,
  useMemo,
} from "react";
import {
  type LayoutChangeEvent,
  ScrollView,
  type ScrollViewProps,
  type ViewStyle,
} from "react-native";
import { tv } from "../../core/tv";
import type { FlatListProps } from "../primitives/FlatList";
import { View } from "../primitives/View";
import { hasChrome } from "./screenChrome";
import {
  ScreenListFooterChrome,
  ScreenListHeaderChrome,
  type ScreenListSlotsParams,
  type ScreenListSlotsProps,
  type ScreenListSlotsResult,
} from "./screenListSlots.shared";

type CellRenderer = NonNullable<
  FlatListProps<unknown>["CellRendererComponent"]
>;
type RenderScroll = (props: ScrollViewProps) => ReactElement<ScrollViewProps>;

const renderScrollView: RenderScroll = (props) => <ScrollView {...props} />;

// What react-native-web does to the direct children of a scroll container, or to
// the list's own header and footer, for the chrome and the cells, which are not.
const screenListScrollVariants = tv({
  slots: { chrome: "", cell: "" },
  variants: {
    // `static`: the content container stays the offset parent of the cells.
    paging: { true: { chrome: "snap-start", cell: "static snap-start" } },
    sticky: { true: { cell: "sticky top-0 z-10" } },
    // The frame of an inverted list is mirrored, and each thing in it back.
    inverted: { true: {} },
    horizontal: { true: {} },
  },
  compoundVariants: [
    {
      inverted: true,
      horizontal: false,
      class: { chrome: "-scale-y-100" },
    },
    { inverted: true, horizontal: true, class: { chrome: "-scale-x-100" } },
  ],
  defaultVariants: { horizontal: false },
});

function pagingFrameStyle(horizontal: boolean): ViewStyle {
  const scrollSnapType = horizontal ? "x mandatory" : "y mandatory";
  // Untyped by react-native, whose own style has no scroll snapping.
  const style: ViewStyle & { scrollSnapType: string } = { scrollSnapType };
  return style;
}

interface ScreenListScrollProps extends ScreenListSlotsProps {
  /** All the props of the list, which hands them to its scroll container. */
  scrollProps: ScrollViewProps & Pick<FlatListProps<unknown>, "inverted">;
  renderScroll: RenderScroll;
  /** The cells of the list, given by it, as is the ref. */
  children?: ReactNode;
  ref?: Ref<ComponentRef<typeof ScrollView>>;
}

/**
 * The list's scroll container, with the chrome beside the cells rather than in
 * the list's own header and footer: the cells, those two included, are the
 * page's `main` landmark, which must hold neither a banner nor a contentinfo.
 *
 * The landmark is `display: contents`, so the cells are still laid out by the
 * content container, its `gap-*` and its sticky range included.
 */
function ScreenListScroll({
  scrollProps: { stickyHeaderIndices, pagingEnabled, ...scrollProps },
  renderScroll,
  header,
  footer,
  children,
  ref,
}: ScreenListScrollProps): ReactNode {
  // An undefined slot is no slot: the list may be the screen of an `AppShell`,
  // which has its own landmark. A slot empty for now still makes it the shell.
  const isShell = header !== undefined || footer !== undefined;
  const paging = pagingEnabled === true;
  const horizontal = scrollProps.horizontal === true;
  const inverted = scrollProps.inverted === true;
  const styles = screenListScrollVariants({ paging, horizontal, inverted });
  return cloneElement(
    renderScroll({
      ...scrollProps,
      style: paging
        ? [pagingFrameStyle(horizontal), scrollProps.style]
        : scrollProps.style,
    }),
    { ref } as Partial<ScrollViewProps>,
    <>
      {hasChrome(header) && (
        <View className={styles.chrome()}>
          <ScreenListHeaderChrome>{header}</ScreenListHeaderChrome>
        </View>
      )}
      <View role={isShell ? "main" : undefined} className="contents">
        {/* The scroll container finds the cells that stick or snap among its
            children, which they no longer are. */}
        {Children.map(children, (cell, index) => {
          const sticky = stickyHeaderIndices?.includes(index) === true;
          if (cell == null || (!sticky && !paging)) return cell;
          return <View className={styles.cell({ sticky })}>{cell}</View>;
        })}
      </View>
      <ScreenListFooterChrome className={styles.chrome()}>
        {footer}
      </ScreenListFooterChrome>
    </>,
  );
}

/**
 * react-native-web measures a cell from its parent, which has no box here: the
 * list would place its window from wrong offsets once scrolled. The content
 * container is still the cell's offset parent.
 */
function withOffsetInContent(event: LayoutChangeEvent): LayoutChangeEvent {
  // Untyped by react-native, set by react-native-web.
  const { target } = event.nativeEvent as unknown as { target: HTMLElement };
  return {
    ...event,
    nativeEvent: {
      ...event.nativeEvent,
      layout: {
        ...event.nativeEvent.layout,
        x: target.offsetLeft,
        y: target.offsetTop,
      },
    },
  };
}

function createCellRenderer(
  Cell: ComponentType<Record<string, unknown>>,
): CellRenderer {
  return function ScreenListCell({ onLayout, ...props }) {
    return (
      <Cell
        {...props}
        onLayout={
          onLayout
            ? (event: LayoutChangeEvent) => {
                onLayout(withOffsetInContent(event));
              }
            : null
        }
      />
    );
  };
}

/** As on native, but the rows are in a `main` landmark, apart from the slots. */
export function useScreenListSlots({
  hasSlots,
  header,
  footer,
  CellRendererComponent,
  renderScrollComponent,
  ...listProps
}: ScreenListSlotsParams): ScreenListSlotsResult {
  const cellRenderer = useMemo(
    () =>
      createCellRenderer(
        (CellRendererComponent ?? View) as ComponentType<
          Record<string, unknown>
        >,
      ),
    [CellRendererComponent],
  );
  if (!hasSlots) {
    return { ...listProps, CellRendererComponent, renderScrollComponent };
  }
  return {
    ...listProps,
    CellRendererComponent: cellRenderer,
    renderScrollComponent: (scrollProps) => (
      <ScreenListScroll
        scrollProps={scrollProps}
        renderScroll={renderScrollComponent ?? renderScrollView}
        header={header}
        footer={footer}
      />
    ),
  };
}
