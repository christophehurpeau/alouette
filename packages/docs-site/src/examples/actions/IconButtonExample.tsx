import { IconButton, TooltipIconButton, View } from "alouette";
import { ArrowLeftRegularIcon } from "alouette-icons/phosphor-icons/ArrowLeft";
import { RowsRegularIcon } from "alouette-icons/phosphor-icons/Rows";
import type { ReactNode } from "react";

export function IconButtonExample(): ReactNode {
  return (
    <View className="flex-row gap-sm">
      <IconButton icon={<ArrowLeftRegularIcon />} aria-label="Go back" />
      <TooltipIconButton
        icon={<RowsRegularIcon />}
        aria-label="Show unified diff"
      />
    </View>
  );
}
