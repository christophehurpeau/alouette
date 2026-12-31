import {
  type ComponentType,
  type ReactNode,
  createElement,
  isValidElement,
} from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { View } from "../primitives/View";
import { hasChrome } from "./screenChrome";
import {
  ScreenListFooterChrome,
  ScreenListHeaderChrome,
  type ScreenListSlotsParams,
  type ScreenListSlotsResult,
} from "./screenListSlots.shared";

type ListComponent = ScreenListSlotsResult["ListHeaderComponent"];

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
  component: ListComponent;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

function ScreenListHeader({
  header,
  component,
  className,
  style,
}: ScreenListHeaderProps): ReactNode {
  return (
    <>
      <ScreenListHeaderChrome>{header}</ScreenListHeaderChrome>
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
      <ScreenListFooterChrome>{footer}</ScreenListFooterChrome>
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
  CellRendererComponent,
  renderScrollComponent,
}: ScreenListSlotsParams): ScreenListSlotsResult {
  const withHeader = hasChrome(header);
  const withFooter = hasChrome(footer);

  return {
    CellRendererComponent,
    renderScrollComponent,
    ListHeaderComponent:
      !withHeader && ListHeaderComponent == null ? undefined : (
        <ScreenListHeader
          header={header}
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
