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
} from "react-native";
import type { FlatListProps } from "../primitives/FlatList";
import { View } from "../primitives/View";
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

interface ScreenListScrollProps extends ScreenListSlotsProps {
  scrollProps: ScrollViewProps;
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
  scrollProps: { stickyHeaderIndices, ...scrollProps },
  renderScroll,
  header,
  footer,
  children,
  ref,
}: ScreenListScrollProps): ReactNode {
  // An undefined slot is no slot: the list may be the screen of an `AppShell`,
  // which has its own landmark. A slot empty for now still makes it the shell.
  const isShell = header !== undefined || footer !== undefined;
  return cloneElement(
    renderScroll(scrollProps),
    { ref } as Partial<ScrollViewProps>,
    <>
      <ScreenListHeaderChrome>{header}</ScreenListHeaderChrome>
      <View role={isShell ? "main" : undefined} className="contents">
        {/* The scroll container finds the sticky cells by their index among its
            children, which they no longer are. */}
        {Children.map(children, (cell, index) =>
          stickyHeaderIndices?.includes(index) ? (
            <View className="sticky top-0 z-10">{cell}</View>
          ) : (
            cell
          ),
        )}
      </View>
      <ScreenListFooterChrome>{footer}</ScreenListFooterChrome>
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
