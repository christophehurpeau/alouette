import {
  type ComponentType,
  type ReactNode,
  createElement,
  isValidElement,
} from "react";
import type { StyleProp, ViewStyle } from "react-native";
import {
  SafeAreaScope,
  allSafeAreaEdges,
} from "../../core/SafeAreaEdgesContext";
import type { FlatListProps } from "../primitives/FlatList";
import { View } from "../primitives/View";

type ListComponent = FlatListProps<unknown>["ListHeaderComponent"];

export interface ScreenListSlotsProps {
  /**
   * Top chrome scrolled with the list — typically an `AppHeader`. It owns the
   * top safe-area inset, and the frame takes the `bar` header's ground, so a
   * pull past the top goes on showing the bar. It sits in the content container
   * like any list header, so that container stays unpadded and unboxed: the
   * rows carry their own column (`page-container`).
   */
  header?: ReactNode;
  /**
   * Bottom chrome closing the scrolled list — a `contentinfo` bar, kept at the
   * bottom of the screen when the rows are too few to reach it.
   */
  footer?: ReactNode;
}

type ScreenListSlotsResult = Pick<
  FlatListProps<unknown>,
  | "ListFooterComponent"
  | "ListFooterComponentClassName"
  | "ListFooterComponentStyle"
  | "ListHeaderComponent"
  | "ListHeaderComponentClassName"
  | "ListHeaderComponentStyle"
>;

interface ScreenListSlotsParams
  extends ScreenListSlotsProps, ScreenListSlotsResult {}

function renderListComponent(component: ListComponent): ReactNode {
  if (component == null) return null;
  if (isValidElement(component)) return component;
  return createElement(component as ComponentType);
}

interface ListComponentWrapperProps {
  component: ListComponent;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

function ListComponentWrapper({
  component,
  className,
  style,
}: ListComponentWrapperProps): ReactNode {
  if (component == null) return null;
  return (
    <View className={className} style={style}>
      {renderListComponent(component)}
    </View>
  );
}

/**
 * Composes the `header` / `footer` slots with the list's own
 * `ListHeaderComponent` / `ListFooterComponent`, which keep their wrapper
 * class and style on a view of their own.
 */
export function useScreenListSlots({
  header,
  footer,
  ...listProps
}: ScreenListSlotsParams): ScreenListSlotsResult {
  const {
    ListHeaderComponent,
    ListHeaderComponentClassName,
    ListHeaderComponentStyle,
    ListFooterComponent,
    ListFooterComponentClassName,
    ListFooterComponentStyle,
  } = listProps;

  const headerProps: ScreenListSlotsResult =
    header === undefined
      ? {
          ListHeaderComponent,
          ListHeaderComponentClassName,
          ListHeaderComponentStyle,
        }
      : {
          ListHeaderComponent: (
            <>
              {header}
              <ListComponentWrapper
                component={ListHeaderComponent}
                className={ListHeaderComponentClassName}
                style={ListHeaderComponentStyle}
              />
            </>
          ),
        };

  // The wrapper takes what the rows leave, so the footer lands at the bottom
  // of a short list instead of right under its last row.
  const footerProps: ScreenListSlotsResult =
    footer === undefined
      ? {
          ListFooterComponent,
          ListFooterComponentClassName,
          ListFooterComponentStyle,
        }
      : {
          ListFooterComponentClassName: "grow",
          ListFooterComponent: (
            <>
              <ListComponentWrapper
                component={ListFooterComponent}
                className={ListFooterComponentClassName}
                style={ListFooterComponentStyle}
              />
              <View className="mt-auto">
                <SafeAreaScope consumedEdges={allSafeAreaEdges}>
                  {footer}
                </SafeAreaScope>
              </View>
            </>
          ),
        };

  return { ...headerProps, ...footerProps };
}
