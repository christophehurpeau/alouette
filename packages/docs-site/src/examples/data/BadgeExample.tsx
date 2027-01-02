import { Badge, Text, View } from "alouette";
import type { ReactNode } from "react";

export function BadgeExample(): ReactNode {
  return (
    <View className="flex-row items-center gap-xs">
      <Text>Invoice 128</Text>
      <Badge accent="success" size="sm">
        Paid
      </Badge>
    </View>
  );
}
