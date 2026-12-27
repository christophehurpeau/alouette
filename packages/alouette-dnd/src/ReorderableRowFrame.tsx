import { Separator, View } from "alouette";
import type { ReactNode } from "react";
import type { ReorderableRowFrameProps } from "./reorderableList.shared";

export function ReorderableRowFrame({
  index,
  label,
  withSeparators,
  below,
  children,
}: ReorderableRowFrameProps): ReactNode {
  return (
    <View role="listitem" aria-label={label}>
      {index === 0 || !withSeparators ? null : (
        <Separator className="border-border-muted" />
      )}
      <View className="gap-xs py-xs">
        {children}
        {below}
      </View>
    </View>
  );
}
