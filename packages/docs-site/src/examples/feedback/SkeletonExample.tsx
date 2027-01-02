import { View } from "alouette";
import type { ReactNode } from "react";

export function SkeletonExample(): ReactNode {
  return (
    <View role="status" aria-label="Loading projects" className="gap-xs">
      <View className="skeleton h-[54px]" />
      <View className="skeleton h-[54px]" />
      <View className="skeleton h-[54px]" />
    </View>
  );
}
