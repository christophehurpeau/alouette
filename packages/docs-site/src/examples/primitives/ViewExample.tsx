import { Button, Text, View } from "alouette";
import type { ReactNode } from "react";

export function ViewExample(): ReactNode {
  return (
    <View className="gap-m md:flex-row md:items-center">
      <View className="gap-xxs">
        <Text className="font-body-bold">Website</Text>
        <Text className="text-sm text-muted">3 members</Text>
      </View>
      <Button text="Invite" />
    </View>
  );
}
