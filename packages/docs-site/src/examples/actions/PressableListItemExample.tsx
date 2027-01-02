import { PressableListItem, Text, View } from "alouette";
import type { ReactNode } from "react";

export function PressableListItemExample(): ReactNode {
  return (
    <View className="gap-xs">
      <PressableListItem aria-label="Open the Website project">
        <Text className="font-body-bold">Website</Text>
        <Text className="text-sm text-muted">3 deployments</Text>
      </PressableListItem>
      <PressableListItem aria-label="Open the Mobile app project">
        <Text className="font-body-bold">Mobile app</Text>
        <Text className="text-sm text-muted">1 deployment</Text>
      </PressableListItem>
    </View>
  );
}
