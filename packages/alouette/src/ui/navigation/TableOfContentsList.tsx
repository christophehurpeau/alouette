import { type ComponentRef, type ReactNode, useRef } from "react";
import type { ScrollView as RNScrollView } from "react-native";
import { ScrollView } from "../primitives/ScrollView";
import { View } from "../primitives/View";
import { useCurrentItemInView } from "./useCurrentItemInView";

export interface TableOfContentsListProps {
  value: string | undefined;
  children: ReactNode;
}

/**
 * The rail and its items, which scroll when their frame is shorter than them.
 * The scroller starts 1px before the rail, or it would clip the marker, which
 * overlaps the rail by as much.
 */
export function TableOfContentsList({
  value,
  children,
}: TableOfContentsListProps): ReactNode {
  const scrollerRef = useRef<ComponentRef<typeof RNScrollView>>(null);
  useCurrentItemInView(scrollerRef, value);

  return (
    <ScrollView ref={scrollerRef} className="-ml-px grow-0 pl-px">
      <View role="list" className="border-l border-border-muted pl-xxs">
        {children}
      </View>
    </ScrollView>
  );
}
