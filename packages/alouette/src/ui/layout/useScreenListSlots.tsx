import {
  type ComponentType,
  type ReactNode,
  createElement,
  isValidElement,
} from "react";
import type { StyleProp, ViewStyle } from "react-native";
import {
  type SafeAreaEdge,
  SafeAreaScope,
  allSafeAreaEdges,
} from "../../core/SafeAreaEdgesContext";
import type { FlatListProps } from "../primitives/FlatList";
import { View } from "../primitives/View";
import {
  hasChrome,
  headerConsumedEdges,
  useHeaderOwnsTopInset,
} from "./screenChrome";

type ListComponent = FlatListProps<unknown>["ListHeaderComponent"];

export interface ScreenListSlotsProps {
  /**
   * Top chrome scrolled with the list — typically an `AppHeader`. It owns the
   * top safe-area inset (unless a `SafeAreaScope` declares a native header over
   * the screen, which the list then clears), and the frame takes the `bar`
   * header's ground, so a pull past the top goes on showing the bar. It sits
   * in the content container like any list header, so that container stays
   * unpadded and unboxed: the rows carry their own column (`page-container`).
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

interface ScreenListHeaderProps {
  header: ReactNode;
  headerConsumedEdges: readonly SafeAreaEdge[];
  component: ListComponent;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

function ScreenListHeader({
  header,
  headerConsumedEdges,
  component,
  className,
  style,
}: ScreenListHeaderProps): ReactNode {
  return (
    <>
      {hasChrome(header) && (
        <SafeAreaScope consumedEdges={headerConsumedEdges}>
          {header}
        </SafeAreaScope>
      )}
      <ListComponentWrapper
        component={component}
        className={className}
        style={style}
      />
    </>
  );
}

interface ScreenListFooterProps {
  footer: ReactNode;
  component: ListComponent;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

function ScreenListFooter({
  footer,
  component,
  className,
  style,
}: ScreenListFooterProps): ReactNode {
  return (
    <>
      <ListComponentWrapper
        component={component}
        className={className}
        style={style}
      />
      {hasChrome(footer) && (
        <View className="mt-auto">
          <SafeAreaScope consumedEdges={allSafeAreaEdges}>
            {footer}
          </SafeAreaScope>
        </View>
      )}
    </>
  );
}

/**
 * Composes the `header` / `footer` slots with the list's own
 * `ListHeaderComponent` / `ListFooterComponent`. The caller's component always
 * sits at the same place, in a view of its own carrying its
 * `List*ComponentClassName` / `List*ComponentStyle`, so a slot appearing or
 * disappearing (`header={signedIn && <AppHeader />}`) never remounts it.
 */
export function useScreenListSlots({
  header,
  footer,
  ListHeaderComponent,
  ListHeaderComponentClassName,
  ListHeaderComponentStyle,
  ListFooterComponent,
  ListFooterComponentClassName,
  ListFooterComponentStyle,
}: ScreenListSlotsParams): ScreenListSlotsResult {
  const withHeader = hasChrome(header);
  const withFooter = hasChrome(footer);
  const headerOwnsTopInset = useHeaderOwnsTopInset(withHeader);

  return {
    ListHeaderComponent:
      !withHeader && ListHeaderComponent == null ? undefined : (
        <ScreenListHeader
          header={header}
          headerConsumedEdges={headerConsumedEdges(headerOwnsTopInset)}
          component={ListHeaderComponent}
          className={ListHeaderComponentClassName}
          style={ListHeaderComponentStyle}
        />
      ),
    // The list's wrapper takes what the rows leave, so the footer lands at the
    // bottom of a short list instead of right under its last row.
    ListFooterComponentClassName: withFooter ? "grow" : undefined,
    ListFooterComponent:
      !withFooter && ListFooterComponent == null ? undefined : (
        <ScreenListFooter
          footer={footer}
          component={ListFooterComponent}
          className={ListFooterComponentClassName}
          style={ListFooterComponentStyle}
        />
      ),
  };
}
