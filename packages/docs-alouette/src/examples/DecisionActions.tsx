import { Button, View } from "alouette";
import type { ReactNode } from "react";

export function DecisionActions(): ReactNode {
  return (
    <View className="flex-row gap-sm">
      <Button accent="neutral" variant="soft" text="Cancel" />
      <Button text="Save" />
    </View>
  );
}
