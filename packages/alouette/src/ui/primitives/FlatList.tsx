import { styled } from "nativewind";
import type { ComponentType, ReactNode } from "react";
import {
  FlatList as RNFlatList,
  type FlatListProps as RNFlatListProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

export interface FlatListProps<ItemT> extends RNFlatListProps<ItemT> {
  /** Classes of the view around `ListHeaderComponent`. */
  ListHeaderComponentClassName?: string;
  /** Classes of the view around `ListFooterComponent`. */
  ListFooterComponentClassName?: string;
}

interface StyledFlatListProps {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  ListHeaderComponentStyle?: StyleProp<ViewStyle>;
  ListFooterComponentStyle?: StyleProp<ViewStyle>;
  columnWrapperStyle?: StyleProp<ViewStyle>;
}

export const FlatList = styled(
  RNFlatList as unknown as ComponentType<StyledFlatListProps>,
  {
    className: "style",
    contentContainerClassName: "contentContainerStyle",
    columnWrapperClassName: "columnWrapperStyle",
    ListHeaderComponentClassName: "ListHeaderComponentStyle",
    ListFooterComponentClassName: "ListFooterComponentStyle",
  },
) as <ItemT>(props: FlatListProps<ItemT>) => ReactNode;
