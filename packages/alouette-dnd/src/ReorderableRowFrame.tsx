import { Separator, View } from "alouette";
import type { ReactNode } from "react";
import type { ReorderableRowFrameProps } from "./reorderableList.shared";

export function ReorderableRowFrame({
  index,
  label,
  below,
  children,
}: ReorderableRowFrameProps): ReactNode {
  return (
    <View role="listitem" aria-label={label}>
      {index === 0 ? null : <Separator />}
      <View className="gap-xs py-xs">
        {children}
        {below}
      </View>
    </View>
  );
}
