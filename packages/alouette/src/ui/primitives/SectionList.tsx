import { styled } from "nativewind";
import type { ComponentType, ReactNode } from "react";
import {
  SectionList as RNSectionList,
  type SectionListProps as RNSectionListProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

type DefaultSectionT = Record<string, unknown>;

export interface SectionListProps<
  ItemT,
  SectionT = DefaultSectionT,
> extends RNSectionListProps<ItemT, SectionT> {
  /** Classes of the view around `ListHeaderComponent`. */
  ListHeaderComponentClassName?: string;
  /** Classes of the view around `ListFooterComponent`. */
  ListFooterComponentClassName?: string;
}

interface StyledSectionListProps {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  ListHeaderComponentStyle?: StyleProp<ViewStyle>;
  ListFooterComponentStyle?: StyleProp<ViewStyle>;
}

export const SectionList = styled(
  RNSectionList as unknown as ComponentType<StyledSectionListProps>,
  {
    className: "style",
    contentContainerClassName: "contentContainerStyle",
    ListHeaderComponentClassName: "ListHeaderComponentStyle",
    ListFooterComponentClassName: "ListFooterComponentStyle",
  },
) as <ItemT, SectionT = DefaultSectionT>(
  props: SectionListProps<ItemT, SectionT>,
) => ReactNode;
